import {
  GUITAR_CHORDS,
  HARMONICA_C_HOLES,
  SAX_FINGERINGS,
  SONODRUM_PRESETS,
  SONGS,
  TRUMPET_VALVES,
  VIOLIN_STRINGS,
  XYLOPHONE_BARS
} from './src/data.mjs';
import {
  formatChordLabel,
  formatNoteName,
  formatPitchShort,
  mapPitchToHarmonica,
  mapPitchToSax,
  mapPitchToSonodrum,
  mapPitchToTrumpet,
  mapPitchToViolin,
  matchesPracticeNote,
  mergeImportedSongs,
  parseAbcSong,
  parseChordPro,
  pitchToFreq,
  suggestCapo,
  suggestHarmonicaTranspose,
  suggestSonodrumTranspose,
  transposeChord,
  transposeChordPro,
  transposeNote,
  transposeParsedSong
} from './src/engine.mjs';
import { detectDefaultLang, t, tCategory } from './src/i18n.mjs';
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
} from './src/renderers.mjs';
import {
  playChordAccompaniment,
  playMelodyPreview,
  playReferenceTone,
  playSonodrumTone,
  playXylophoneTone,
  startMicTuner,
  stopMelodyPreview
} from './src/tuner.mjs';

const STORAGE_KEY = 'musikgriff_custom_songs_v1';
const FAVORITES_KEY = 'musikgriff_favorites_v1';
const PREFS_KEY = 'musikgriff_prefs_v1';

const prefs = loadPrefs();

const state = {
  view: 'songs',
  search: '',
  category: 'Alle',
  selectedSongId: SONGS[0].id,
  instrument: 'guitar', // 'guitar' | 'piano' | 'recorder' | 'sonodrum'
  showNotes: true,
  transpose: 0,
  guitarCapo: 0,
  sonodrumKey: prefs.sonodrumKey || 'C',
  sonodrumSize: prefs.sonodrumSize || 15,
  trumpetShift: prefs.trumpetShift !== undefined ? prefs.trumpetShift : 2,
  saxShift: prefs.saxShift !== undefined ? prefs.saxShift : 9,
  xyloChromatic: Boolean(prefs.xyloChromatic),
  lang: prefs.lang || detectDefaultLang(typeof navigator !== 'undefined' ? navigator.language : 'de'),
  recorderSystem: prefs.recorderSystem || 'baroque',
  notation: prefs.notation || 'intl', // 'intl' | 'de'
  tempoPct: prefs.tempoPct || 100,
  countIn: prefs.countIn !== undefined ? prefs.countIn : true,
  loopMelody: Boolean(prefs.loopMelody),
  playChords: prefs.playChords !== undefined ? prefs.playChords : true,
  standMode: false,
  mobileListCollapsed: true,
  wakeLockEnabled: false,
  wakeLockSentinel: null,
  playingNoteIdx: -1,
  isPlayingMelody: false,
  countInBeat: 0,
  practiceActive: false,
  practiceStopFn: null,
  practiceIdx: 0,
  practiceStreak: 0,
  practiceHeard: '--',
  practiceDone: false,
  customSongs: loadCustomSongs(),
  favorites: loadFavorites(),
  tunerActive: false,
  tunerStopFn: null,
  tunerPreset: 'chromatic'
};

function loadCustomSongs() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveCustomSongs(list) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

function loadFavorites() {
  try {
    const raw = localStorage.getItem(FAVORITES_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveFavorites(list) {
  localStorage.setItem(FAVORITES_KEY, JSON.stringify(list));
}

function loadPrefs() {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function savePrefs() {
  localStorage.setItem(
    PREFS_KEY,
    JSON.stringify({
      lang: state.lang,
      notation: state.notation,
      tempoPct: state.tempoPct,
      countIn: state.countIn,
      loopMelody: state.loopMelody,
      playChords: state.playChords,
      recorderSystem: state.recorderSystem,
      sonodrumKey: state.sonodrumKey,
      sonodrumSize: state.sonodrumSize,
      trumpetShift: state.trumpetShift,
      saxShift: state.saxShift,
      xyloChromatic: state.xyloChromatic
    })
  );
}

function getCurrentSonodrumPreset() {
  const id = `${state.sonodrumKey}-${state.sonodrumSize}`;
  return SONODRUM_PRESETS[id] || SONODRUM_PRESETS['C-15'];
}

function tr(key, params = {}) {
  return t(state.lang, key, params);
}

function isFavorite(songId) {
  return state.favorites.includes(songId);
}

function toggleFavorite(songId) {
  if (isFavorite(songId)) {
    state.favorites = state.favorites.filter((id) => id !== songId);
  } else {
    state.favorites = [...state.favorites, songId];
  }
  saveFavorites(state.favorites);
}

function allSongs() {
  return [...SONGS, ...state.customSongs];
}

function filteredSongs() {
  const q = state.search.trim().toLowerCase();
  return allSongs().filter((song) => {
    if (state.category === 'Favoriten') {
      if (!isFavorite(song.id)) return false;
    } else if (state.category !== 'Alle' && song.category !== state.category) {
      return false;
    }
    if (!q) return true;
    const hay = `${song.title} ${song.artist} ${song.category} ${song.abc || ''} ${song.chordPro || ''}`.toLowerCase();
    return hay.includes(q);
  });
}

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getProcessedSong(song) {
  if (song.type === 'abc') {
    const parsed = parseAbcSong(song.abc);
    const transposed = transposeParsedSong(parsed, state.transpose);
    return { kind: 'abc', data: transposed };
  }
  const parsedCp = parseChordPro(song.chordPro || '');
  const transposedCp = transposeChordPro(parsedCp, state.transpose);
  const scaleNotes = (song.scaleNotes || []).map((n) => transposeNote(n, state.transpose));
  return { kind: 'chords', data: transposedCp, scaleNotes };
}

function stopPracticeMic() {
  if (state.practiceStopFn) {
    state.practiceStopFn();
    state.practiceStopFn = null;
  }
  state.practiceActive = false;
  state.practiceStreak = 0;
}

function stopAllPlaybackAndPractice() {
  stopMelodyPreview();
  state.isPlayingMelody = false;
  state.playingNoteIdx = -1;
  state.countInBeat = 0;
  stopPracticeMic();
}

function updateCustomFormatHint() {
  const format = document.getElementById('custom-format')?.value || 'chordpro';
  const body = document.getElementById('custom-body');
  const hint = document.getElementById('custom-hint');
  if (!body || !hint) return;
  if (format === 'abc') {
    body.placeholder = 'K:C\n"C" C D E F | "G" G2 G2 |\nw:Lyrics...';
    hint.innerHTML = tr('hintAbc');
  } else {
    body.placeholder = tr('bodyPhChordPro');
    hint.innerHTML = tr('hintChordPro');
  }
}

function applyStaticTranslations() {
  document.documentElement.lang = state.lang;
  document.title = tr('appTitle');

  const setText = (id, text) => {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  };

  setText('app-subtitle', tr('appSubtitle'));
  setText('nav-songs', tr('navSongs'));
  setText('nav-tuner', tr('navTuner'));
  setText('nav-add', tr('navAdd'));

  const langBtn = document.getElementById('btn-lang');
  if (langBtn) {
    langBtn.textContent = state.lang === 'en' ? 'EN / DE' : 'DE / EN';
    langBtn.title = tr('langTitle');
    langBtn.classList.toggle('active', state.lang === 'en');
  }

  const notationBtn = document.getElementById('btn-notation');
  if (notationBtn) {
    notationBtn.title = tr('notationTitle');
  }

  const wakeBtn = document.getElementById('btn-wakelock');
  if (wakeBtn) {
    wakeBtn.textContent = state.wakeLockEnabled ? tr('wakeActive') : tr('wakeHold');
  }

  const standBtn = document.getElementById('btn-stand-mode');
  if (standBtn) {
    standBtn.textContent = state.standMode ? tr('standClose') : tr('standOpen');
  }

  const searchInput = document.getElementById('song-search');
  if (searchInput) searchInput.placeholder = tr('searchPlaceholder');

  document.querySelectorAll('#category-pills [data-cat]').forEach((btn) => {
    btn.textContent = tCategory(btn.dataset.cat, state.lang);
  });

  setText('tuner-title', tr('tunerTitle'));
  setText('tuner-subtitle', tr('tunerSubtitle'));
  const tunerBtn = document.getElementById('tuner-toggle-btn');
  if (tunerBtn) {
    tunerBtn.textContent = state.tunerActive ? tr('micStop') : tr('micStart');
  }

  document.querySelectorAll('#tuner-presets [data-preset]').forEach((btn) => {
    const p = btn.dataset.preset;
    if (p === 'chromatic') btn.textContent = tr('presetChromatic');
    else if (p === 'guitar') btn.textContent = tr('presetGuitar');
    else if (p === 'ukulele') btn.textContent = tr('presetUkulele');
    else if (p === 'violin') btn.textContent = tr('presetViolin');
    else if (p === 'recorder') btn.textContent = tr('presetRecorder');
    else if (p === 'sonodrum') btn.textContent = tr('presetSonodrum');
  });

  setText('tuner-flat-lbl', tr('flatLabel'));
  setText('tuner-sharp-lbl', tr('sharpLabel'));
  if (!state.tunerActive) {
    setText('tuner-cents', `0 ${tr('centUnit')}`);
  }

  setText('modal-title', tr('modalTitle'));
  setText('lbl-field-title', tr('fieldTitle'));
  const titleIn = document.getElementById('custom-title');
  if (titleIn) titleIn.placeholder = tr('fieldTitlePh');
  setText('lbl-field-artist', tr('fieldArtist'));
  const artistIn = document.getElementById('custom-artist');
  if (artistIn) artistIn.placeholder = tr('fieldArtistPh');
  setText('lbl-field-format', tr('fieldFormat'));
  setText('opt-chordpro', tr('formatChordPro'));
  setText('opt-abc', tr('formatAbc'));
  setText('lbl-field-body', tr('fieldBody'));
  setText('btn-import-songs', tr('btnImport'));
  setText('btn-export-songs', tr('btnExport'));
  setText('btn-save-song', tr('btnSave'));
  updateCustomFormatHint();
}

function updateMobileSongToggle() {
  const panel = document.getElementById('song-list-panel');
  const btn = document.getElementById('btn-mobile-songlist');
  if (!panel || !btn) return;
  panel.classList.toggle('mobile-collapsed', state.mobileListCollapsed);
  const items = filteredSongs();
  const current = allSongs().find((s) => s.id === state.selectedSongId) || items[0];
  const titleText = current ? current.title : tr('selectSong');
  const actionText = state.mobileListCollapsed
    ? tr('mobileListShow', { count: items.length })
    : tr('mobileListHide');
  btn.innerHTML = `<span class="song-item-title">${esc(titleText)}</span><span class="badge">${esc(actionText)}</span>`;
}

function renderSongList() {
  const listEl = document.getElementById('song-list');
  const items = filteredSongs();
  updateMobileSongToggle();
  if (items.length === 0) {
    listEl.innerHTML = `<li class="muted">${esc(tr('noSongsFound'))}</li>`;
    return;
  }

  listEl.innerHTML = items
    .map((song) => {
      const active = song.id === state.selectedSongId ? 'active' : '';
      const favActive = isFavorite(song.id) ? 'active' : '';
      const badgeClass = song.category === 'Pop' ? 'badge badge-pop' : 'badge';
      const badgeLabel = song.type === 'abc' ? tr('badgeMelody') : tr('badgeChords');
      return `<li class="song-item-row">
        <button type="button" class="song-item ${active}" data-song-id="${esc(song.id)}">
          <div>
            <span class="song-item-title">${esc(song.title)}</span>
            <span class="song-item-meta">${esc(song.artist)} - ${esc(tCategory(song.category, state.lang))}</span>
          </div>
          <span class="${badgeClass}">${esc(badgeLabel)}</span>
        </button>
        <button type="button" class="fav-btn ${favActive}" data-fav-id="${esc(song.id)}" aria-label="${esc(tr('favoriteToggleTitle'))}" title="${esc(tr('favoriteToggleTitle'))}">
          ${isFavorite(song.id) ? '★' : '☆'}
        </button>
      </li>`;
    })
    .join('');

  listEl.querySelectorAll('[data-song-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      stopAllPlaybackAndPractice();
      state.selectedSongId = btn.dataset.songId;
      state.transpose = 0;
      state.guitarCapo = 0;
      state.practiceIdx = 0;
      state.practiceDone = false;
      state.mobileListCollapsed = true;
      renderApp();
    });
  });

  listEl.querySelectorAll('[data-fav-id]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleFavorite(btn.dataset.favId);
      renderApp();
    });
  });
}

function renderAbcChordLines(parsed) {
  let html = '';
  let noteIdx = 0;
  const measuresPerLine = 4;
  for (let i = 0; i < parsed.measures.length; i += measuresPerLine) {
    const slice = parsed.measures.slice(i, i + measuresPerLine);
    html += `<div class="lyric-line">`;
    slice.forEach((m) => {
      m.events.forEach((ev) => {
        if (ev.type === 'rest') return;
        const idx = noteIdx++;
        const chordText = ev.chord ? esc(formatChordLabel(ev.chord, state.notation)) : '&nbsp;';
        const wordText = ev.lyric ? esc(ev.lyric) : esc(formatPitchShort(ev.pitch, state.notation));
        html += `<div class="lyric-seg" data-lyric-idx="${idx}" data-note-pitch="${esc(ev.pitch)}">
          <span class="seg-chord">${chordText}</span>
          <span class="seg-text">${wordText}</span>
        </div>`;
      });
    });
    html += `</div>`;
  }
  return html;
}

function renderChordProLines(cp) {
  return cp.lines
    .map((line) => {
      if (line.isBarLine) {
        return `<div class="lyric-line">${line.segments
          .map((s) => `<span class="bar-pill">${esc(formatChordLabel(s.chord, state.notation))}</span>`)
          .join('')}</div>`;
      }
      return `<div class="lyric-line">${line.segments
        .map(
          (s) => `<div class="lyric-seg">
            <span class="seg-chord">${s.chord ? esc(formatChordLabel(s.chord, state.notation)) : '&nbsp;'}</span>
            <span class="seg-text">${esc(s.text)}</span>
          </div>`
        )
        .join('')}</div>`;
    })
    .join('');
}

function getActiveChordAt(notes, idx) {
  if (!notes || idx < 0) return '';
  for (let i = Math.min(idx, notes.length - 1); i >= 0; i--) {
    if (notes[i] && notes[i].chord) return notes[i].chord;
  }
  return '';
}

function highlightPlayingStep(idx, notes) {
  const detailEl = document.getElementById('song-detail');
  if (!detailEl) return;

  detailEl
    .querySelectorAll('.staff-note.playing, .recorder-card.playing, .drum-card.playing, .wind-card.playing, .lyric-seg.playing, .melody-chip.playing, .diagram-card.playing')
    .forEach((el) => el.classList.remove('playing'));

  const liveStatus = document.getElementById('live-piano-status');
  const liveWrap = document.getElementById('live-piano-wrap');
  const liveDrumWrap = document.getElementById('live-drum-wrap');
  const liveXyloWrap = document.getElementById('live-xylo-wrap');

  if (idx < 0 || !notes || !notes[idx]) {
    if (liveStatus) liveStatus.textContent = tr('livePianoHint');
    if (liveDrumWrap) {
      liveDrumWrap.innerHTML = renderSonodrumSvg(getCurrentSonodrumPreset(), null, state.notation);
    }
    if (liveXyloWrap) {
      liveXyloWrap.innerHTML = renderXylophoneSvg(XYLOPHONE_BARS, null, state.xyloChromatic, state.notation);
    }
    return;
  }

  const note = notes[idx];
  const activeChord = getActiveChordAt(notes, idx);

  const staffNote = detailEl.querySelector(`[data-staff-note-idx="${idx}"]`);
  if (staffNote) staffNote.classList.add('playing');

  const recCard = detailEl.querySelector(`[data-recorder-idx="${idx}"]`);
  if (recCard) {
    recCard.classList.add('playing');
  }

  const drumCard = detailEl.querySelector(`[data-drum-idx="${idx}"]`);
  if (drumCard) {
    drumCard.classList.add('playing');
  }

  const windCard = detailEl.querySelector(`[data-wind-idx="${idx}"]`);
  if (windCard) {
    windCard.classList.add('playing');
  }

  if (liveXyloWrap) {
    liveXyloWrap.innerHTML = renderXylophoneSvg(XYLOPHONE_BARS, note.pitch, state.xyloChromatic, state.notation);
  }

  if (liveDrumWrap) {
    const mapped = mapPitchToSonodrum(note.pitch, getCurrentSonodrumPreset());
    liveDrumWrap.innerHTML = renderSonodrumSvg(
      getCurrentSonodrumPreset(),
      mapped ? mapped.tongue.pitch : null,
      state.notation
    );
  }

  const lyricSeg = detailEl.querySelector(`[data-lyric-idx="${idx}"]`);
  if (lyricSeg) lyricSeg.classList.add('playing');

  const melodyChip = detailEl.querySelector(`[data-melody-idx="${idx}"]`);
  if (melodyChip) melodyChip.classList.add('playing');

  if (activeChord) {
    detailEl
      .querySelectorAll(`[data-guitar-chord="${CSS.escape(activeChord)}"], [data-piano-chord="${CSS.escape(activeChord)}"]`)
      .forEach((card) => card.classList.add('playing'));
  }

  if (liveWrap) {
    liveWrap.innerHTML = renderPianoChordSvg(activeChord, note.pitch, state.notation);
  }
  if (liveStatus) {
    const pitchLabel = formatPitchShort(note.pitch, state.notation);
    const chordLabel = activeChord ? formatChordLabel(activeChord, state.notation) : '';
    liveStatus.textContent =
      tr('livePianoStatus', { pitch: pitchLabel }) +
      (chordLabel ? tr('livePianoChordPart', { chord: chordLabel }) : '');
  }
}

function renderSongDetail() {
  const detailEl = document.getElementById('song-detail');
  const song = allSongs().find((s) => s.id === state.selectedSongId) || filteredSongs()[0];
  if (!song) {
    detailEl.innerHTML = `<p class="muted">${esc(tr('selectSong'))}</p>`;
    return;
  }

  const processed = getProcessedSong(song);
  const uniqueChords = processed.data.uniqueChords || [];
  const transposeLabel = state.transpose > 0 ? `+${state.transpose}` : `${state.transpose}`;
  const baseBpm = song.bpm || 108;
  const effectiveBpm = Math.round((baseBpm * state.tempoPct) / 100);
  const keyLabel =
    processed.kind === 'abc'
      ? formatChordLabel(processed.data.key, state.notation)
      : song.key
        ? formatChordLabel(transposeChord(song.key, state.transpose), state.notation)
        : '';

  let html = `
    <div class="song-head">
      <div>
        <h2>${esc(song.title)}</h2>
        <p class="muted">${esc(song.artist)} - ${esc(tCategory(song.category, state.lang))}${keyLabel ? ` - ${esc(tr('keyLabel'))}: ${esc(keyLabel)}` : ''}</p>
      </div>
      <div class="control-group">
        <button type="button" id="btn-fav-song" class="small-btn ${isFavorite(song.id) ? 'active' : ''}">
          ${esc(isFavorite(song.id) ? tr('favoriteOn') : tr('favoriteAdd'))}
        </button>
        ${
          song.isCustom
            ? `<button type="button" id="btn-delete-custom" class="small-btn">${esc(tr('deleteSong'))}</button>`
            : ''
        }
      </div>
    </div>

    <div class="instrument-tabs">
      <button type="button" class="inst-btn ${state.instrument === 'guitar' ? 'active' : ''}" data-inst="guitar">${esc(tr('instGuitar'))}</button>
      <button type="button" class="inst-btn ${state.instrument === 'ukulele' ? 'active' : ''}" data-inst="ukulele">${esc(tr('instUkulele'))}</button>
      <button type="button" class="inst-btn ${state.instrument === 'piano' ? 'active' : ''}" data-inst="piano">${esc(tr('instPiano'))}</button>
      <button type="button" class="inst-btn ${state.instrument === 'recorder' ? 'active' : ''}" data-inst="recorder">${esc(tr('instRecorder'))}</button>
      <button type="button" class="inst-btn ${state.instrument === 'sonodrum' ? 'active' : ''}" data-inst="sonodrum">${esc(tr('instSonodrum'))}</button>
      <button type="button" class="inst-btn ${state.instrument === 'xylophone' ? 'active' : ''}" data-inst="xylophone">${esc(tr('instXylophone'))}</button>
      <button type="button" class="inst-btn ${state.instrument === 'violin' ? 'active' : ''}" data-inst="violin">${esc(tr('instViolin'))}</button>
      <button type="button" class="inst-btn ${state.instrument === 'harmonica' ? 'active' : ''}" data-inst="harmonica">${esc(tr('instHarmonica'))}</button>
      <button type="button" class="inst-btn ${state.instrument === 'trumpet' ? 'active' : ''}" data-inst="trumpet">${esc(tr('instTrumpet'))}</button>
      <button type="button" class="inst-btn ${state.instrument === 'sax' ? 'active' : ''}" data-inst="sax">${esc(tr('instSax'))}</button>
    </div>

    <div class="controls-bar">
      ${
        processed.kind === 'abc'
          ? `<div class="control-group">
              <button type="button" id="btn-play-melody" class="play-hero-btn ${state.isPlayingMelody ? 'active' : ''}">
                ${esc(state.isPlayingMelody ? tr('stop') : tr('playMelody'))}
              </button>
              <span id="countin-badge" class="countin-badge ${state.countInBeat ? '' : 'hidden'}">${esc(tr('countInBadge', { beat: state.countInBeat }))}</span>
            </div>`
          : ''
      }
      <div class="control-group">
        <button type="button" id="btn-toggle-notes" class="small-btn ${state.showNotes ? 'active' : ''}">
          ${esc(state.showNotes ? tr('notesOn') : tr('notesOff'))}
        </button>
      </div>
      <div class="control-group">
        <span class="muted">${esc(tr('keyLabel'))}:</span>
        <button type="button" id="btn-trans-down" class="small-btn">-1</button>
        <strong>${transposeLabel}</strong>
        <button type="button" id="btn-trans-up" class="small-btn">+1</button>
        ${state.transpose !== 0 ? `<button type="button" id="btn-trans-reset" class="small-btn">${esc(tr('reset'))}</button>` : ''}
      </div>
      ${
        state.instrument === 'recorder'
          ? `<div class="control-group">
              <button type="button" id="btn-rec-baroque" class="small-btn ${state.recorderSystem === 'baroque' ? 'active' : ''}">${esc(tr('baroque'))}</button>
              <button type="button" id="btn-rec-german" class="small-btn ${state.recorderSystem === 'german' ? 'active' : ''}">${esc(tr('german'))}</button>
            </div>`
          : ''
      }
      ${
        processed.kind === 'abc'
          ? `<div class="tempo-control">
              <span class="muted">${esc(tr('tempoLabel'))}:</span>
              <input id="tempo-slider" type="range" min="50" max="125" step="5" value="${state.tempoPct}" aria-label="${esc(tr('tempoLabel'))}" />
              <strong id="tempo-label">${state.tempoPct}% (${effectiveBpm} BPM)</strong>
            </div>
            <div class="control-group">
              <button type="button" id="btn-toggle-countin" class="small-btn ${state.countIn ? 'active' : ''}">${esc(tr('countIn'))}</button>
              <button type="button" id="btn-toggle-loop" class="small-btn ${state.loopMelody ? 'active' : ''}">${esc(tr('loop'))}</button>
              <button type="button" id="btn-toggle-chords" class="small-btn ${state.playChords ? 'active' : ''}">${esc(tr('accompaniment'))}</button>
            </div>`
          : ''
      }
    </div>
  `;

  const infoNoteText = state.lang === 'en' && song.infoNoteEn ? song.infoNoteEn : song.infoNote;
  if (infoNoteText) {
    html += `<div class="info-banner">${esc(infoNoteText)}</div>`;
  }

  if (state.showNotes && processed.kind === 'abc') {
    html += `<div class="staff-wrap">${renderStaffSvg(processed.data, state.notation)}</div>`;
  }

  if (state.instrument === 'guitar') {
    const capoSuggestion = suggestCapo(uniqueChords, GUITAR_CHORDS);
    html += `<div class="capo-bar">
      <div class="control-group">
        <strong>${esc(tr('capoLabel'))}:</strong>
        <button type="button" id="btn-capo-down" class="small-btn">-1</button>
        <span>${esc(state.guitarCapo === 0 ? tr('noCapo') : tr('fretLabel', { n: state.guitarCapo }))}</span>
        <button type="button" id="btn-capo-up" class="small-btn">+1</button>
        ${state.guitarCapo > 0 ? `<button type="button" id="btn-capo-reset" class="small-btn">${esc(tr('reset'))}</button>` : ''}
      </div>
      ${
        capoSuggestion.capo > 0 && state.guitarCapo !== capoSuggestion.capo
          ? `<button type="button" id="btn-apply-capo-tip" class="capo-tip-btn" data-capo="${capoSuggestion.capo}">
              ${esc(tr('capoTip', { capo: capoSuggestion.capo, saved: capoSuggestion.barreSaved }))}
            </button>`
          : ''
      }
    </div>`;

    html += `<p class="muted" style="margin-bottom:10px">${esc(tr('guitarSizeHint'))}</p>`;
    html += `<h3>${esc(tr('guitarChordsHead'))}</h3>`;
    html += `<div class="diagrams-grid">${
      uniqueChords.length
        ? uniqueChords
            .map((c) => {
              const shape = state.guitarCapo > 0 ? transposeChord(c, -state.guitarCapo) : c;
              const capNote =
                state.guitarCapo > 0
                  ? `<div class="capo-sub">${esc(tr('soundingLabel', { chord: formatChordLabel(c, state.notation) }))}</div>`
                  : '';
              return `<div class="diagram-card" data-guitar-chord="${esc(c)}" data-sound-chord="${esc(c)}">${renderGuitarChordSvg(
                shape,
                state.notation
              )}${capNote}</div>`;
            })
            .join('')
        : `<p class="muted">${esc(tr('noChords'))}</p>`
    }</div>`;
    html += `<h3>${esc(tr('progressionHead'))}</h3><div class="lyrics-sheet">${
      processed.kind === 'abc' ? renderAbcChordLines(processed.data) : renderChordProLines(processed.data)
    }</div>`;
  } else if (state.instrument === 'piano') {
    if (processed.kind === 'abc') {
      const initChord = getActiveChordAt(processed.data.notes, 0) || uniqueChords[0] || '';
      const initPitch = processed.data.notes[0]?.pitch || null;
      html += `<h3>${esc(tr('livePianoHead'))}</h3>`;
      html += `<div id="live-piano-box" class="live-piano-box">
        <div id="live-piano-status" class="live-piano-status">${esc(tr('livePianoHint'))}</div>
        <div id="live-piano-wrap">${renderPianoChordSvg(initChord, initPitch, state.notation)}</div>
      </div>`;
    }
    html += `<h3>${esc(tr('pianoChordsHead'))}</h3>`;
    html += `<div class="piano-grid">${
      uniqueChords.length
        ? uniqueChords
            .map(
              (c) =>
                `<div class="diagram-card" data-piano-chord="${esc(c)}" data-sound-chord="${esc(c)}">${renderPianoChordSvg(
                  c,
                  null,
                  state.notation
                )}</div>`
            )
            .join('')
        : `<p class="muted">${esc(tr('noChords'))}</p>`
    }</div>`;
    if (processed.kind === 'abc') {
      html += `<h3>${esc(tr('melodyNotesHead'))}</h3><div class="melody-chips">${processed.data.notes
        .map(
          (n, idx) =>
            `<button type="button" class="melody-chip" data-melody-idx="${idx}" data-note-pitch="${esc(n.pitch)}">${esc(
              formatPitchShort(n.pitch, state.notation)
            )}${n.lyric ? ` (${esc(n.lyric)})` : ''}</button>`
        )
        .join('')}</div>`;
    } else {
      html += `<h3>${esc(tr('chordFlowHead'))}</h3><div class="lyrics-sheet">${renderChordProLines(processed.data)}</div>`;
    }
  } else if (state.instrument === 'recorder') {
    const sysName = state.recorderSystem === 'baroque' ? tr('baroque') : tr('german');
    if (processed.kind === 'abc') {
      const targetNote = processed.data.notes[Math.min(state.practiceIdx, processed.data.notes.length - 1)];
      const targetLabel = targetNote ? formatPitchShort(targetNote.pitch, state.notation) : '--';
      const statusText = state.practiceDone
        ? tr('practiceDone')
        : state.practiceActive
          ? tr('practiceStatus', {
              target: targetLabel,
              heard: state.practiceHeard,
              cur: state.practiceIdx + 1,
              total: processed.data.notes.length
            })
          : tr('practiceHint');

      html += `<div id="practice-box" class="practice-box ${state.practiceDone ? 'hit' : ''}">
        <div id="practice-status" class="practice-status">${esc(statusText)}</div>
        <div class="control-group">
          <button type="button" id="btn-practice-toggle" class="small-btn ${state.practiceActive ? 'active' : ''}">
            ${esc(state.practiceActive ? tr('practiceStop') : tr('practiceStart'))}
          </button>
          <button type="button" id="btn-practice-reset" class="small-btn">${esc(tr('practiceReset'))}</button>
        </div>
      </div>`;
      html += `<div id="practice-error" class="alert-box hidden"></div>`;

      html += `<h3>${esc(tr('recorderHead', { sys: sysName }))}</h3>`;
      html += `<div class="recorder-strip">${processed.data.notes
        .map((n, idx) => {
          const activeIdx = state.practiceActive ? state.practiceIdx : state.playingNoteIdx;
          const activeClass = idx === activeIdx ? 'playing' : '';
          return `<div class="recorder-card ${activeClass}" data-recorder-idx="${idx}" data-note-pitch="${esc(n.pitch)}">${renderRecorderSvg(
            n.pitch,
            state.recorderSystem,
            n.lyric,
            state.notation
          )}</div>`;
        })
        .join('')}</div>`;
    } else {
      html += `<h3>${esc(tr('recorderScaleHead', { sys: sysName }))}</h3>`;
      html += `<p class="muted">${esc(tr('recorderScaleHint'))}</p>`;
      html += `<div class="recorder-strip">${(processed.scaleNotes || [])
        .map(
          (p) => `<div class="recorder-card" data-note-pitch="${esc(p)}">${renderRecorderSvg(
            p,
            state.recorderSystem,
            '',
            state.notation
          )}</div>`
        )
        .join('')}</div>`;
      html += `<h3>${esc(tr('recorderOrientHead'))}</h3><div class="lyrics-sheet">${renderChordProLines(processed.data)}</div>`;
    }
  } else if (state.instrument === 'sonodrum') {
    const preset = getCurrentSonodrumPreset();
    const keyDisplay = formatNoteName(preset.key, state.notation);
    const autoTrans = processed.kind === 'abc' ? suggestSonodrumTranspose(processed.data.notes, preset) : null;

    html += `<div class="sonodrum-bar">
      <div class="control-group">
        <strong>${esc(tr('sonodrumTuning'))}:</strong>
        <button type="button" class="small-btn ${state.sonodrumKey === 'C' ? 'active' : ''}" data-drum-key="C">${esc(tr('sonodrumKeyC'))}</button>
        <button type="button" class="small-btn ${state.sonodrumKey === 'D' ? 'active' : ''}" data-drum-key="D">${esc(tr('sonodrumKeyD'))}</button>
      </div>
      <div class="control-group">
        <strong>${esc(tr('sonodrumSize'))}:</strong>
        <button type="button" class="small-btn ${state.sonodrumSize === 8 ? 'active' : ''}" data-drum-size="8">8</button>
        <button type="button" class="small-btn ${state.sonodrumSize === 11 ? 'active' : ''}" data-drum-size="11">11</button>
        <button type="button" class="small-btn ${state.sonodrumSize === 15 ? 'active' : ''}" data-drum-size="15">15</button>
      </div>
      ${
        autoTrans && autoTrans.shift !== 0 && autoTrans.bestMisses < autoTrans.currentMisses
          ? `<button type="button" id="btn-drum-autotrans" class="capo-tip-btn" data-shift="${autoTrans.shift}">
              ${esc(
                tr('sonodrumAutoTranspose', {
                  key: `${keyDisplay}-${preset.size}`,
                  shift: autoTrans.shift > 0 ? `+${autoTrans.shift}` : `${autoTrans.shift}`
                })
              )}
            </button>`
          : ''
      }
    </div>`;

    if (autoTrans && autoTrans.currentMisses > 0) {
      html += `<div class="info-banner">${esc(tr('sonodrumOffScaleWarn', { count: autoTrans.currentMisses }))}</div>`;
    }

    if (processed.kind === 'abc') {
      const targetNote = processed.data.notes[Math.min(state.practiceIdx, processed.data.notes.length - 1)];
      const mappedTarget = targetNote ? mapPitchToSonodrum(targetNote.pitch, preset) : null;
      const targetLabel = mappedTarget
        ? `${mappedTarget.tongue.digit}${mappedTarget.tongue.dot > 0 ? "'" : mappedTarget.tongue.dot < 0 ? '.' : ''} (${formatPitchShort(mappedTarget.tongue.pitch, state.notation)})`
        : targetNote
          ? formatPitchShort(targetNote.pitch, state.notation)
          : '--';
      const statusText = state.practiceDone
        ? tr('practiceDone')
        : state.practiceActive
          ? tr('practiceStatus', {
              target: targetLabel,
              heard: state.practiceHeard,
              cur: state.practiceIdx + 1,
              total: processed.data.notes.length
            })
          : tr('sonodrumPracticeHint');

      html += `<div id="practice-box" class="practice-box ${state.practiceDone ? 'hit' : ''}">
        <div id="practice-status" class="practice-status">${esc(statusText)}</div>
        <div class="control-group">
          <button type="button" id="btn-practice-toggle" class="small-btn ${state.practiceActive ? 'active' : ''}">
            ${esc(state.practiceActive ? tr('practiceStop') : tr('practiceStart'))}
          </button>
          <button type="button" id="btn-practice-reset" class="small-btn">${esc(tr('practiceReset'))}</button>
        </div>
      </div>`;
      html += `<div id="practice-error" class="alert-box hidden"></div>`;
    }

    html += `<h3>${esc(tr('sonodrumLiveHead'))}</h3>`;
    html += `<div id="live-drum-wrap" class="sonodrum-wrap">${renderSonodrumSvg(preset, null, state.notation)}</div>`;

    if (processed.kind === 'abc') {
      html += `<h3>${esc(tr('sonodrumSheetHead'))}</h3>`;
      html += `<div class="drum-strip">${processed.data.notes
        .map((n, idx) => {
          const mapped = mapPitchToSonodrum(n.pitch, preset);
          const activeIdx = state.practiceActive ? state.practiceIdx : state.playingNoteIdx;
          const activeClass = idx === activeIdx ? 'playing' : '';
          if (!mapped) {
            return `<div class="drum-card offscale ${activeClass}" data-drum-idx="${idx}" data-note-pitch="${esc(n.pitch)}">
              <div class="jianpu-num"><span>-</span></div>
              <div class="drum-note-sub">${esc(formatPitchShort(n.pitch, state.notation))}</div>
              <div class="drum-lyric-sub">${esc(n.lyric || tr('sonodrumOffScaleTag'))}</div>
            </div>`;
          }
          const tng = mapped.tongue;
          const dotTop = tng.dot > 0 ? '<span class="jianpu-dot active"></span>' : '<span class="jianpu-dot"></span>';
          const dotBot = tng.dot < 0 ? '<span class="jianpu-dot active"></span>' : '<span class="jianpu-dot"></span>';
          const noteLbl = formatPitchShort(tng.pitch, state.notation);
          return `<div class="drum-card ${activeClass}" data-drum-idx="${idx}" data-drum-sound="${esc(tng.pitch)}" title="${mapped.octaveAdjusted ? esc(tr('sonodrumOctaveHint')) : ''}">
            <div class="jianpu-num">${dotTop}<span>${esc(tng.digit)}</span>${dotBot}</div>
            <div class="drum-note-sub">${esc(noteLbl)}</div>
            ${n.lyric ? `<div class="drum-lyric-sub">${esc(n.lyric)}</div>` : ''}
          </div>`;
        })
        .join('')}</div>`;
    }
  } else if (state.instrument === 'ukulele') {
    html += `<h3>${esc(tr('ukuleleChordsHead'))}</h3>`;
    html += `<div class="diagrams-grid">${
      uniqueChords.length
        ? uniqueChords
            .map(
              (c) =>
                `<div class="diagram-card" data-guitar-chord="${esc(c)}" data-sound-chord="${esc(c)}">${renderUkuleleChordSvg(
                  c,
                  state.notation
                )}</div>`
            )
            .join('')
        : `<p class="muted">${esc(tr('noChords'))}</p>`
    }</div>`;
    html += `<h3>${esc(tr('progressionHead'))}</h3><div class="lyrics-sheet">${
      processed.kind === 'abc' ? renderAbcChordLines(processed.data) : renderChordProLines(processed.data)
    }</div>`;
  } else if (state.instrument === 'trumpet') {
    html += `<div class="sonodrum-bar">
      <div class="control-group">
        <button type="button" class="small-btn ${state.trumpetShift === 2 ? 'active' : ''}" data-trumpet-shift="2">${esc(tr('trumpetModeBb'))}</button>
        <button type="button" class="small-btn ${state.trumpetShift === 0 ? 'active' : ''}" data-trumpet-shift="0">${esc(tr('trumpetModeC'))}</button>
      </div>
    </div>`;
    if (processed.kind === 'abc') {
      html += `<h3>${esc(tr('trumpetHead'))}</h3>`;
      html += `<div class="wind-strip">${processed.data.notes
        .map((n, idx) => {
          const mapped = mapPitchToTrumpet(n.pitch, TRUMPET_VALVES, state.trumpetShift);
          const activeClass = idx === state.playingNoteIdx ? 'playing' : '';
          return `<div class="wind-card ${activeClass}" data-wind-idx="${idx}" data-note-pitch="${esc(n.pitch)}">${
            mapped
              ? renderTrumpetSvg(mapped.writtenPitch, mapped.valves, n.lyric, state.notation)
              : `<span>${esc(formatPitchShort(n.pitch, state.notation))}</span>`
          }</div>`;
        })
        .join('')}</div>`;
    } else {
      html += `<h3>${esc(tr('chordFlowHead'))}</h3><div class="lyrics-sheet">${renderChordProLines(processed.data)}</div>`;
    }
  } else if (state.instrument === 'sax') {
    html += `<div class="sonodrum-bar">
      <div class="control-group">
        <button type="button" class="small-btn ${state.saxShift === 9 ? 'active' : ''}" data-sax-shift="9">${esc(tr('saxAlto'))}</button>
        <button type="button" class="small-btn ${state.saxShift === 2 ? 'active' : ''}" data-sax-shift="2">${esc(tr('saxTenor'))}</button>
      </div>
    </div>`;
    if (processed.kind === 'abc') {
      html += `<h3>${esc(tr('saxHead'))}</h3>`;
      html += `<div class="wind-strip">${processed.data.notes
        .map((n, idx) => {
          const mapped = mapPitchToSax(n.pitch, SAX_FINGERINGS, state.saxShift);
          const activeClass = idx === state.playingNoteIdx ? 'playing' : '';
          return `<div class="wind-card ${activeClass}" data-wind-idx="${idx}" data-note-pitch="${esc(n.pitch)}">${
            mapped
              ? renderSaxSvg(mapped.writtenPitch, mapped.fingering, n.lyric, state.notation)
              : `<span>${esc(formatPitchShort(n.pitch, state.notation))}</span>`
          }</div>`;
        })
        .join('')}</div>`;
    } else {
      html += `<h3>${esc(tr('chordFlowHead'))}</h3><div class="lyrics-sheet">${renderChordProLines(processed.data)}</div>`;
    }
  } else if (state.instrument === 'violin') {
    html += `<p class="muted" style="margin-bottom:10px">${esc(tr('violinSizeHint'))}</p>`;
    if (processed.kind === 'abc') {
      html += `<h3>${esc(tr('violinHead'))}</h3>`;
      html += `<div class="wind-strip">${processed.data.notes
        .map((n, idx) => {
          const mapped = mapPitchToViolin(n.pitch, VIOLIN_STRINGS);
          const activeClass = idx === state.playingNoteIdx ? 'playing' : '';
          return `<div class="wind-card ${activeClass}" data-wind-idx="${idx}" data-note-pitch="${esc(n.pitch)}">${renderViolinSvg(
            mapped,
            n.lyric,
            state.notation
          )}</div>`;
        })
        .join('')}</div>`;
    } else {
      html += `<h3>${esc(tr('chordFlowHead'))}</h3><div class="lyrics-sheet">${renderChordProLines(processed.data)}</div>`;
    }
  } else if (state.instrument === 'harmonica') {
    const autoHarm = processed.kind === 'abc' ? suggestHarmonicaTranspose(processed.data.notes, HARMONICA_C_HOLES) : null;
    if (autoHarm && autoHarm.currentMisses > 0) {
      html += `<div class="sonodrum-bar">
        <span>${esc(tr('harmonicaOffScaleWarn', { count: autoHarm.currentMisses }))}</span>
        ${
          autoHarm.shift !== 0 && autoHarm.bestMisses < autoHarm.currentMisses
            ? `<button type="button" id="btn-harm-autotrans" class="capo-tip-btn" data-shift="${autoHarm.shift}">
                ${esc(tr('harmonicaAutoTranspose', { shift: autoHarm.shift > 0 ? `+${autoHarm.shift}` : `${autoHarm.shift}` }))}
              </button>`
            : ''
        }
      </div>`;
    }
    if (processed.kind === 'abc') {
      html += `<h3>${esc(tr('harmonicaHead'))}</h3>`;
      html += `<div class="wind-strip">${processed.data.notes
        .map((n, idx) => {
          const mapped = mapPitchToHarmonica(n.pitch, HARMONICA_C_HOLES);
          const activeClass = idx === state.playingNoteIdx ? 'playing' : '';
          if (!mapped) {
            return `<div class="wind-card offscale ${activeClass}" data-wind-idx="${idx}" data-note-pitch="${esc(n.pitch)}">
              <strong>-</strong>
              <div class="drum-note-sub">${esc(formatPitchShort(n.pitch, state.notation))}</div>
              <div class="drum-lyric-sub">${esc(n.lyric || tr('sonodrumOffScaleTag'))}</div>
            </div>`;
          }
          return `<div class="wind-card ${activeClass}" data-wind-idx="${idx}" data-note-pitch="${esc(mapped.pitch)}">${renderHarmonicaSvg(
            mapped,
            n.lyric,
            state.notation
          )}</div>`;
        })
        .join('')}</div>`;
    } else {
      html += `<h3>${esc(tr('chordFlowHead'))}</h3><div class="lyrics-sheet">${renderChordProLines(processed.data)}</div>`;
    }
  } else if (state.instrument === 'xylophone') {
    html += `<div class="sonodrum-bar">
      <div class="control-group">
        <button type="button" class="small-btn ${!state.xyloChromatic ? 'active' : ''}" data-xylo-mode="diatonic">${esc(tr('xyloDiatonic'))}</button>
        <button type="button" class="small-btn ${state.xyloChromatic ? 'active' : ''}" data-xylo-mode="chromatic">${esc(tr('xyloChromatic'))}</button>
      </div>
    </div>`;
    html += `<h3>${esc(tr('xyloLiveHead'))}</h3>`;
    html += `<div id="live-xylo-wrap" class="xylo-wrap">${renderXylophoneSvg(
      XYLOPHONE_BARS,
      null,
      state.xyloChromatic,
      state.notation
    )}</div>`;
    if (processed.kind === 'abc') {
      html += `<h3>${esc(tr('xyloSheetHead'))}</h3><div class="melody-chips">${processed.data.notes
        .map(
          (n, idx) =>
            `<button type="button" class="melody-chip" data-melody-idx="${idx}" data-xylo-note="${esc(n.pitch)}">${esc(
              formatPitchShort(n.pitch, state.notation)
            )}${n.lyric ? ` (${esc(n.lyric)})` : ''}</button>`
        )
        .join('')}</div>`;
    }
  }

  detailEl.innerHTML = html;

  detailEl.querySelectorAll('[data-trumpet-shift]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.trumpetShift = Number(btn.dataset.trumpetShift);
      savePrefs();
      renderSongDetail();
    });
  });

  detailEl.querySelectorAll('[data-sax-shift]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.saxShift = Number(btn.dataset.saxShift);
      savePrefs();
      renderSongDetail();
    });
  });

  detailEl.querySelectorAll('[data-xylo-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.xyloChromatic = btn.dataset.xyloMode === 'chromatic';
      savePrefs();
      renderSongDetail();
    });
  });

  document.getElementById('btn-harm-autotrans')?.addEventListener('click', (e) => {
    stopAllPlaybackAndPractice();
    const shift = Number(e.currentTarget.dataset.shift) || 0;
    state.transpose = Math.max(-6, Math.min(6, state.transpose + shift));
    renderSongDetail();
  });

  document.getElementById('live-xylo-wrap')?.addEventListener('click', (e) => {
    const bar = e.target.closest('[data-xylo-pitch]');
    if (!bar) return;
    playXylophoneTone(pitchToFreq(bar.dataset.xyloPitch), 1.1);
  });

  detailEl.querySelectorAll('[data-xylo-note]').forEach((chip) => {
    chip.addEventListener('click', () => {
      playXylophoneTone(pitchToFreq(chip.dataset.xyloNote), 1.0);
      const idx = Number(chip.dataset.melodyIdx);
      if (!Number.isNaN(idx) && processed.kind === 'abc') {
        highlightPlayingStep(idx, processed.data.notes);
      }
    });
  });

  // Bind Sonodrum controls & delegated clicks
  detailEl.querySelectorAll('[data-drum-key]').forEach((btn) => {
    btn.addEventListener('click', () => {
      stopAllPlaybackAndPractice();
      state.sonodrumKey = btn.dataset.drumKey;
      savePrefs();
      renderSongDetail();
    });
  });

  detailEl.querySelectorAll('[data-drum-size]').forEach((btn) => {
    btn.addEventListener('click', () => {
      stopAllPlaybackAndPractice();
      state.sonodrumSize = Number(btn.dataset.drumSize) || 15;
      savePrefs();
      renderSongDetail();
    });
  });

  document.getElementById('btn-drum-autotrans')?.addEventListener('click', (e) => {
    stopAllPlaybackAndPractice();
    const shift = Number(e.currentTarget.dataset.shift) || 0;
    state.transpose = Math.max(-6, Math.min(6, state.transpose + shift));
    renderSongDetail();
  });

  document.getElementById('live-drum-wrap')?.addEventListener('click', (e) => {
    const tongueEl = e.target.closest('[data-drum-pitch]');
    if (!tongueEl) return;
    playSonodrumTone(pitchToFreq(tongueEl.dataset.drumPitch), 1.6);
  });

  detailEl.querySelectorAll('[data-drum-sound]').forEach((card) => {
    card.addEventListener('click', () => {
      playSonodrumTone(pitchToFreq(card.dataset.drumSound), 1.5);
      const idx = Number(card.dataset.drumIdx);
      if (!Number.isNaN(idx) && processed.kind === 'abc') {
        highlightPlayingStep(idx, processed.data.notes);
      }
    });
  });

  // Bind controls
  document.getElementById('btn-fav-song')?.addEventListener('click', () => {
    toggleFavorite(song.id);
    renderApp();
  });

  detailEl.querySelectorAll('[data-inst]').forEach((btn) => {
    btn.addEventListener('click', () => {
      stopPracticeMic();
      state.instrument = btn.dataset.inst;
      renderSongDetail();
    });
  });

  document.getElementById('btn-toggle-notes')?.addEventListener('click', () => {
    state.showNotes = !state.showNotes;
    renderSongDetail();
  });

  document.getElementById('btn-trans-down')?.addEventListener('click', () => {
    stopAllPlaybackAndPractice();
    state.transpose = Math.max(-6, state.transpose - 1);
    renderSongDetail();
  });

  document.getElementById('btn-trans-up')?.addEventListener('click', () => {
    stopAllPlaybackAndPractice();
    state.transpose = Math.min(6, state.transpose + 1);
    renderSongDetail();
  });

  document.getElementById('btn-trans-reset')?.addEventListener('click', () => {
    stopAllPlaybackAndPractice();
    state.transpose = 0;
    renderSongDetail();
  });

  document.getElementById('btn-rec-baroque')?.addEventListener('click', () => {
    state.recorderSystem = 'baroque';
    savePrefs();
    renderSongDetail();
  });

  document.getElementById('btn-rec-german')?.addEventListener('click', () => {
    state.recorderSystem = 'german';
    savePrefs();
    renderSongDetail();
  });

  document.getElementById('btn-capo-down')?.addEventListener('click', () => {
    state.guitarCapo = Math.max(0, state.guitarCapo - 1);
    renderSongDetail();
  });

  document.getElementById('btn-capo-up')?.addEventListener('click', () => {
    state.guitarCapo = Math.min(7, state.guitarCapo + 1);
    renderSongDetail();
  });

  document.getElementById('btn-capo-reset')?.addEventListener('click', () => {
    state.guitarCapo = 0;
    renderSongDetail();
  });

  document.getElementById('btn-apply-capo-tip')?.addEventListener('click', (e) => {
    state.guitarCapo = Number(e.currentTarget.dataset.capo) || 0;
    renderSongDetail();
  });

  document.getElementById('tempo-slider')?.addEventListener('input', (e) => {
    state.tempoPct = Number(e.target.value) || 100;
    savePrefs();
    const lbl = document.getElementById('tempo-label');
    if (lbl) lbl.textContent = `${state.tempoPct}% (${Math.round((baseBpm * state.tempoPct) / 100)} BPM)`;
  });

  document.getElementById('btn-toggle-countin')?.addEventListener('click', () => {
    state.countIn = !state.countIn;
    savePrefs();
    renderSongDetail();
  });

  document.getElementById('btn-toggle-loop')?.addEventListener('click', () => {
    state.loopMelody = !state.loopMelody;
    savePrefs();
    renderSongDetail();
  });

  document.getElementById('btn-toggle-chords')?.addEventListener('click', () => {
    state.playChords = !state.playChords;
    savePrefs();
    renderSongDetail();
  });

  document.getElementById('btn-delete-custom')?.addEventListener('click', () => {
    stopAllPlaybackAndPractice();
    state.customSongs = state.customSongs.filter((s) => s.id !== song.id);
    saveCustomSongs(state.customSongs);
    state.selectedSongId = SONGS[0].id;
    renderApp();
  });

  const playBtn = document.getElementById('btn-play-melody');
  playBtn?.addEventListener('click', () => {
    if (state.isPlayingMelody) {
      stopMelodyPreview();
      state.isPlayingMelody = false;
      state.playingNoteIdx = -1;
      state.countInBeat = 0;
      playBtn.classList.remove('active');
      playBtn.textContent = tr('playMelody');
      document.getElementById('countin-badge')?.classList.add('hidden');
      highlightPlayingStep(-1, processed.data.notes);
      return;
    }
    stopPracticeMic();
    const bpmNow = Math.round(((song.bpm || 108) * state.tempoPct) / 100);
    state.isPlayingMelody = true;
    playBtn.classList.add('active');
    playBtn.textContent = tr('stop');

    playMelodyPreview(processed.data.notes, {
      bpm: bpmNow,
      countIn: state.countIn,
      loop: state.loopMelody,
      playChords: state.playChords,
      toneStyle:
        state.instrument === 'sonodrum'
          ? 'sonodrum'
          : state.instrument === 'xylophone'
            ? 'xylophone'
            : 'default',
      onCountIn: (beat) => {
        state.countInBeat = beat;
        const badge = document.getElementById('countin-badge');
        if (!badge) return;
        if (beat > 0) {
          badge.textContent = tr('countInBadge', { beat });
          badge.classList.remove('hidden');
        } else {
          badge.classList.add('hidden');
        }
      },
      onStep: (idx) => {
        state.playingNoteIdx = idx;
        highlightPlayingStep(idx, processed.data.notes);
      },
      onDone: () => {
        state.isPlayingMelody = false;
        state.playingNoteIdx = -1;
        state.countInBeat = 0;
        const btn = document.getElementById('btn-play-melody');
        if (btn) {
          btn.classList.remove('active');
          btn.textContent = tr('playMelody');
        }
        document.getElementById('countin-badge')?.classList.add('hidden');
        highlightPlayingStep(-1, processed.data.notes);
      }
    });
  });

  // Live microphone practice mode for recorder
  document.getElementById('btn-practice-reset')?.addEventListener('click', () => {
    state.practiceIdx = 0;
    state.practiceStreak = 0;
    state.practiceDone = false;
    state.practiceHeard = '--';
    renderSongDetail();
  });

  document.getElementById('btn-practice-toggle')?.addEventListener('click', async () => {
    if (state.practiceActive) {
      stopPracticeMic();
      renderSongDetail();
      return;
    }

    stopMelodyPreview();
    state.isPlayingMelody = false;
    if (state.tunerActive) {
      await toggleTunerMic();
    }

    const errBox = document.getElementById('practice-error');
    if (errBox) errBox.classList.add('hidden');
    if (state.practiceDone) {
      state.practiceIdx = 0;
      state.practiceDone = false;
    }
    state.practiceStreak = 0;

    const stopFn = await startMicTuner(
      (reading) => {
        if (!state.practiceActive) return;
        const notes = processed.data.notes;
        const target = notes[state.practiceIdx];
        if (!target) return;

        const targetLabel = formatPitchShort(target.pitch, state.notation);
        const heardLabel = reading
          ? `${formatNoteName(reading.note, state.notation)}${reading.octave}`
          : '--';
        state.practiceHeard = heardLabel;

        const box = document.getElementById('practice-box');
        const statusEl = document.getElementById('practice-status');

        if (reading && matchesPracticeNote(reading, target.pitch)) {
          state.practiceStreak += 1;
          if (state.practiceStreak >= 3) {
            state.practiceStreak = 0;
            state.practiceIdx += 1;
            if (state.practiceIdx >= notes.length) {
              state.practiceDone = true;
              stopPracticeMic();
              renderSongDetail();
              return;
            }
            if (box) {
              box.classList.add('hit');
              setTimeout(() => box.classList.remove('hit'), 260);
            }
            highlightPlayingStep(state.practiceIdx, notes);
          }
        } else {
          state.practiceStreak = 0;
        }

        const nextTarget = notes[state.practiceIdx];
        if (statusEl && nextTarget) {
          const nextLabel = formatPitchShort(nextTarget.pitch, state.notation);
          statusEl.textContent = tr('practiceStatus', {
            target: nextLabel,
            heard: heardLabel,
            cur: state.practiceIdx + 1,
            total: notes.length
          });
        } else if (statusEl && !nextTarget) {
          statusEl.textContent = `${targetLabel} - ${heardLabel}`;
        }
      },
      (msg) => {
        stopPracticeMic();
        if (errBox) {
          errBox.textContent = msg;
          errBox.classList.remove('hidden');
        }
        const btn = document.getElementById('btn-practice-toggle');
        if (btn) {
          btn.classList.remove('active');
          btn.textContent = tr('practiceStart');
        }
      },
      state.lang
    );

    if (errBox && errBox.classList.contains('hidden')) {
      state.practiceStopFn = stopFn;
      state.practiceActive = true;
      renderSongDetail();
      highlightPlayingStep(state.practiceIdx, processed.data.notes);
    }
  });

  if ((state.playingNoteIdx >= 0 || state.practiceActive) && processed.kind === 'abc') {
    const activeIdx = state.practiceActive ? state.practiceIdx : state.playingNoteIdx;
    highlightPlayingStep(activeIdx, processed.data.notes);
  }

  detailEl.querySelectorAll('[data-note-pitch]').forEach((el) => {
    el.addEventListener('click', () => {
      playReferenceTone(pitchToFreq(el.dataset.notePitch), 0.7);
      const idxAttr =
        el.dataset.staffNoteIdx ??
        el.dataset.recorderIdx ??
        el.dataset.melodyIdx ??
        el.dataset.lyricIdx ??
        el.dataset.windIdx;
      if (idxAttr !== undefined && processed.kind === 'abc') {
        highlightPlayingStep(Number(idxAttr), processed.data.notes);
      }
    });
  });

  detailEl.querySelectorAll('[data-sound-chord]').forEach((card) => {
    card.addEventListener('click', () => {
      playChordAccompaniment(card.dataset.soundChord, 1.3);
    });
  });
}

function getTunerPresets() {
  const bName = formatNoteName('B', state.notation);
  return {
    chromatic: [
      { label: 'C4', freq: 261.63 },
      { label: tr('concertPitch'), freq: 440.0 }
    ],
    guitar: [
      { label: `E2 (${tr('stringLabel', { n: 6 })})`, freq: 82.41 },
      { label: `A2 (${tr('stringLabel', { n: 5 })})`, freq: 110.0 },
      { label: `D3 (${tr('stringLabel', { n: 4 })})`, freq: 146.83 },
      { label: `G3 (${tr('stringLabel', { n: 3 })})`, freq: 196.0 },
      { label: `${bName}3 (${tr('stringLabel', { n: 2 })})`, freq: 246.94 },
      { label: `E4 (${tr('stringLabel', { n: 1 })})`, freq: 329.63 }
    ],
    ukulele: [
      { label: `G4 (${tr('stringLabel', { n: 4 })})`, freq: 392.0 },
      { label: `C4 (${tr('stringLabel', { n: 3 })})`, freq: 261.63 },
      { label: `E4 (${tr('stringLabel', { n: 2 })})`, freq: 329.63 },
      { label: `A4 (${tr('stringLabel', { n: 1 })})`, freq: 440.0 }
    ],
    violin: [
      { label: `G3 (${tr('stringLabel', { n: 4 })})`, freq: 196.0 },
      { label: `D4 (${tr('stringLabel', { n: 3 })})`, freq: 293.66 },
      { label: `A4 (${tr('stringLabel', { n: 2 })})`, freq: 440.0 },
      { label: `E5 (${tr('stringLabel', { n: 1 })})`, freq: 659.25 }
    ],
    recorder: [
      { label: tr('soundingC'), freq: 523.25 },
      { label: 'D5', freq: 587.33 },
      { label: 'E5', freq: 659.25 },
      { label: 'F5', freq: 698.46 },
      { label: 'G5', freq: 783.99 },
      { label: 'A5', freq: 880.0 }
    ],
    sonodrum: [
      { label: '1 - C4', freq: 261.63 },
      { label: '2 - D4', freq: 293.66 },
      { label: '3 - E4', freq: 329.63 },
      { label: '4 - F4', freq: 349.23 },
      { label: '5 - G4', freq: 392.0 },
      { label: '6 - A4', freq: 440.0 },
      { label: `7 - ${bName}4`, freq: 493.88 },
      { label: "1' - C5", freq: 523.25 }
    ]
  };
}

function renderTunerRefs() {
  const container = document.getElementById('reference-tones');
  const presets = getTunerPresets();
  const items = presets[state.tunerPreset] || presets.chromatic;
  container.innerHTML = `
    <strong>${esc(tr('refTonesHead'))}</strong>
    <div class="ref-tones-grid">
      ${items
        .map(
          (item) =>
            `<button type="button" class="small-btn" data-ref-freq="${item.freq}">${esc(item.label)}</button>`
        )
        .join('')}
    </div>
  `;
  container.querySelectorAll('[data-ref-freq]').forEach((btn) => {
    btn.addEventListener('click', () => {
      playReferenceTone(Number(btn.dataset.refFreq), 1.4);
    });
  });
}

function updateTunerDisplay(reading) {
  const noteEl = document.getElementById('tuner-note');
  const freqEl = document.getElementById('tuner-freq');
  const needleEl = document.getElementById('tuner-needle');
  const centsEl = document.getElementById('tuner-cents');

  if (!reading) {
    noteEl.textContent = '--';
    noteEl.classList.remove('in-tune');
    freqEl.textContent = '0.0 Hz';
    needleEl.style.left = '50%';
    centsEl.textContent = tr('waitingTone');
    return;
  }

  noteEl.textContent = `${formatNoteName(reading.note, state.notation)}${reading.octave}`;
  const inTune = Math.abs(reading.cents) <= 5;
  noteEl.classList.toggle('in-tune', inTune);
  freqEl.textContent = `${reading.freq.toFixed(1)} Hz`;

  const clamped = Math.max(-50, Math.min(50, reading.cents));
  const pct = 50 + clamped;
  needleEl.style.left = `${pct}%`;
  centsEl.textContent = `${reading.cents > 0 ? '+' : ''}${reading.cents} ${tr('centUnit')}${inTune ? ' ✓' : ''}`;
}

async function toggleTunerMic() {
  const btn = document.getElementById('tuner-toggle-btn');
  const errEl = document.getElementById('tuner-error');
  errEl.classList.add('hidden');

  if (state.tunerActive) {
    state.tunerStopFn?.();
    state.tunerStopFn = null;
    state.tunerActive = false;
    btn.textContent = tr('micStart');
    updateTunerDisplay(null);
    return;
  }

  stopPracticeMic();
  btn.textContent = tr('micStarting');
  const stopFn = await startMicTuner(
    (reading) => updateTunerDisplay(reading),
    (msg) => {
      errEl.textContent = msg;
      errEl.classList.remove('hidden');
      state.tunerActive = false;
      btn.textContent = tr('micStart');
    },
    state.lang
  );
  if (errEl.classList.contains('hidden')) {
    state.tunerStopFn = stopFn;
    state.tunerActive = true;
    btn.textContent = tr('micStop');
  }
}

async function setWakeLock(enabled) {
  const btn = document.getElementById('btn-wakelock');
  if (!('wakeLock' in navigator)) {
    if (enabled) {
      alert(tr('wakeUnsupported'));
    }
    state.wakeLockEnabled = false;
    if (btn) {
      btn.classList.remove('active');
      btn.textContent = tr('wakeHold');
    }
    return;
  }

  if (!enabled) {
    try {
      await state.wakeLockSentinel?.release();
    } catch {
      // Ignore release errors
    }
    state.wakeLockSentinel = null;
    state.wakeLockEnabled = false;
    if (btn) {
      btn.classList.remove('active');
      btn.textContent = tr('wakeHold');
    }
    return;
  }

  try {
    state.wakeLockSentinel = await navigator.wakeLock.request('screen');
    state.wakeLockEnabled = true;
    if (btn) {
      btn.classList.add('active');
      btn.textContent = tr('wakeActive');
    }
    state.wakeLockSentinel.addEventListener('release', () => {
      if (!state.wakeLockEnabled && btn) {
        btn.classList.remove('active');
        btn.textContent = tr('wakeHold');
      }
    });
  } catch {
    state.wakeLockEnabled = false;
    if (btn) {
      btn.classList.remove('active');
      btn.textContent = tr('wakeHold');
    }
  }
}

function updateNotationButton() {
  const btn = document.getElementById('btn-notation');
  if (!btn) return;
  btn.textContent = state.notation === 'de' ? 'DE (H/B)' : 'INT (B/Bb)';
  btn.classList.toggle('active', state.notation === 'de');
}

function switchView(view) {
  if (view !== 'songs') {
    stopPracticeMic();
  }
  state.view = view;
  document.getElementById('view-songs').classList.toggle('hidden', view !== 'songs');
  document.getElementById('view-tuner').classList.toggle('hidden', view !== 'tuner');
  document.getElementById('nav-songs').classList.toggle('active', view === 'songs');
  document.getElementById('nav-tuner').classList.toggle('active', view === 'tuner');
  if (view === 'tuner') {
    renderTunerRefs();
  }
}

function renderApp() {
  renderSongList();
  renderSongDetail();
}

function initEvents() {
  updateNotationButton();
  applyStaticTranslations();

  document.getElementById('nav-songs').addEventListener('click', () => switchView('songs'));
  document.getElementById('nav-tuner').addEventListener('click', () => switchView('tuner'));

  document.getElementById('btn-lang').addEventListener('click', () => {
    state.lang = state.lang === 'de' ? 'en' : 'de';
    savePrefs();
    applyStaticTranslations();
    renderApp();
    if (state.view === 'tuner') renderTunerRefs();
  });

  document.getElementById('btn-notation').addEventListener('click', () => {
    state.notation = state.notation === 'intl' ? 'de' : 'intl';
    savePrefs();
    updateNotationButton();
    renderSongDetail();
    if (state.view === 'tuner') renderTunerRefs();
  });

  document.getElementById('btn-wakelock').addEventListener('click', () => {
    setWakeLock(!state.wakeLockEnabled);
  });

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && state.wakeLockEnabled) {
      setWakeLock(true);
    }
  });

  document.getElementById('btn-stand-mode').addEventListener('click', (e) => {
    state.standMode = !state.standMode;
    document.body.classList.toggle('stand-mode', state.standMode);
    e.currentTarget.classList.toggle('active', state.standMode);
    e.currentTarget.textContent = state.standMode ? tr('standClose') : tr('standOpen');
  });

  const modal = document.getElementById('custom-modal');
  document.getElementById('nav-add').addEventListener('click', () => {
    const status = document.getElementById('import-status');
    if (status) status.textContent = '';
    modal.classList.remove('hidden');
  });
  document.getElementById('modal-close').addEventListener('click', () => modal.classList.add('hidden'));

  document.getElementById('custom-format').addEventListener('change', updateCustomFormatHint);

  document.getElementById('custom-song-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const title = document.getElementById('custom-title').value.trim();
    const artist = document.getElementById('custom-artist').value.trim() || tr('customDefaultArtist');
    const format = document.getElementById('custom-format').value;
    const body = document.getElementById('custom-body').value.trim();
    if (!title || !body) return;

    const newSong = {
      id: `custom-${Date.now()}`,
      title,
      artist,
      category: 'Eigene',
      type: format === 'abc' ? 'abc' : 'chords',
      isCustom: true,
      bpm: 110,
      ...(format === 'abc'
        ? { abc: body.includes('K:') ? body : `T:${title}\nM:4/4\nL:1/4\nK:C\n${body}` }
        : { chordPro: body, scaleNotes: ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5'] })
    };

    state.customSongs.push(newSong);
    saveCustomSongs(state.customSongs);
    state.selectedSongId = newSong.id;
    state.category = 'Alle';
    e.target.reset();
    modal.classList.add('hidden');
    switchView('songs');
    renderApp();
  });

  document.getElementById('btn-export-songs').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(state.customSongs, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = state.lang === 'en' ? 'tono-custom-songs.json' : 'tono-eigene-lieder.json';
    a.click();
    URL.revokeObjectURL(url);
  });

  const importInput = document.getElementById('import-songs-input');
  document.getElementById('btn-import-songs').addEventListener('click', () => {
    importInput.click();
  });

  importInput.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    const status = document.getElementById('import-status');
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      const { merged, addedCount } = mergeImportedSongs(state.customSongs, parsed);
      state.customSongs = merged;
      saveCustomSongs(state.customSongs);
      if (status) {
        status.textContent = addedCount > 0 ? tr('importedCount', { count: addedCount }) : tr('importNone');
      }
      renderApp();
    } catch {
      if (status) status.textContent = tr('importInvalid');
    } finally {
      importInput.value = '';
    }
  });

  document.getElementById('btn-mobile-songlist')?.addEventListener('click', () => {
    state.mobileListCollapsed = !state.mobileListCollapsed;
    updateMobileSongToggle();
  });

  document.getElementById('song-search').addEventListener('input', (e) => {
    state.search = e.target.value;
    state.mobileListCollapsed = false;
    renderSongList();
  });

  document.getElementById('category-pills').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-cat]');
    if (!btn) return;
    state.category = btn.dataset.cat;
    state.mobileListCollapsed = false;
    document.querySelectorAll('#category-pills .pill').forEach((p) => {
      p.classList.toggle('active', p === btn);
    });
    renderApp();
  });

  document.getElementById('tuner-toggle-btn').addEventListener('click', toggleTunerMic);

  document.getElementById('tuner-presets').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-preset]');
    if (!btn) return;
    state.tunerPreset = btn.dataset.preset;
    document.querySelectorAll('#tuner-presets .pill').forEach((p) => {
      p.classList.toggle('active', p === btn);
    });
    renderTunerRefs();
  });

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
}

initEvents();
renderApp();
