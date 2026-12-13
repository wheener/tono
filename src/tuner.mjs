/**
 * Browser Web Audio API microphone tuner + reference tone & melody preview synth.
 */

import { PIANO_CHORDS } from './data.mjs';
import { detectPitchYIN, freqToNoteInfo, normalizeChordName, pitchToFreq } from './engine.mjs';
import { t } from './i18n.mjs';

let sharedAudioCtx = null;
let melodyStopFn = null;

function getAudioContext() {
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new Ctx();
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume();
  }
  return sharedAudioCtx;
}

export function playReferenceTone(freq, durationSec = 1.2) {
  const ctx = getAudioContext();
  if (!ctx || !freq) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.exponentialRampToValueAtTime(0.24, now + 0.03);
  gain.gain.exponentialRampToValueAtTime(0.001, now + durationSec);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + durationSec + 0.02);
}

export function playMetronomeClick(accent = false) {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(accent ? 1100 : 800, now);
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.exponentialRampToValueAtTime(accent ? 0.25 : 0.16, now + 0.005);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.07);
}

export function playXylophoneTone(freq, durationSec = 1.1) {
  const ctx = getAudioContext();
  if (!ctx || !freq) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const chime = ctx.createOscillator();
  const g1 = ctx.createGain();
  const g2 = ctx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, now);
  chime.type = 'sine';
  chime.frequency.setValueAtTime(freq * 4, now);

  g1.gain.setValueAtTime(0.001, now);
  g1.gain.exponentialRampToValueAtTime(0.26, now + 0.008);
  g1.gain.exponentialRampToValueAtTime(0.001, now + durationSec);

  g2.gain.setValueAtTime(0.001, now);
  g2.gain.exponentialRampToValueAtTime(0.05, now + 0.006);
  g2.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

  osc.connect(g1);
  chime.connect(g2);
  g1.connect(ctx.destination);
  g2.connect(ctx.destination);

  osc.start(now);
  chime.start(now);
  osc.stop(now + durationSec + 0.03);
  chime.stop(now + 0.16);
}

export function playSonodrumTone(freq, durationSec = 1.6) {
  const ctx = getAudioContext();
  if (!ctx || !freq) return;

  const now = ctx.currentTime;
  const fundamental = ctx.createOscillator();
  const overtone = ctx.createOscillator();
  const g1 = ctx.createGain();
  const g2 = ctx.createGain();

  fundamental.type = 'sine';
  fundamental.frequency.setValueAtTime(freq, now);
  overtone.type = 'sine';
  overtone.frequency.setValueAtTime(freq * 2, now);

  g1.gain.setValueAtTime(0.001, now);
  g1.gain.exponentialRampToValueAtTime(0.28, now + 0.015);
  g1.gain.exponentialRampToValueAtTime(0.001, now + durationSec);

  g2.gain.setValueAtTime(0.001, now);
  g2.gain.exponentialRampToValueAtTime(0.045, now + 0.012);
  g2.gain.exponentialRampToValueAtTime(0.001, now + durationSec * 0.45);

  fundamental.connect(g1);
  overtone.connect(g2);
  g1.connect(ctx.destination);
  g2.connect(ctx.destination);

  fundamental.start(now);
  overtone.start(now);
  fundamental.stop(now + durationSec + 0.03);
  overtone.stop(now + durationSec * 0.5 + 0.03);
}

export function playChordAccompaniment(chordName, durationSec = 1.4) {
  const ctx = getAudioContext();
  if (!ctx || !chordName) return;
  const offsets = PIANO_CHORDS[normalizeChordName(chordName)];
  if (!offsets || offsets.length === 0) return;

  const now = ctx.currentTime;
  offsets.forEach((offset, idx) => {
    const midi = 48 + offset; // C3 base octave for warm accompaniment
    const freq = 440 * Math.pow(2, (midi - 69) / 12);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    const startAt = now + idx * 0.015;
    osc.frequency.setValueAtTime(freq, startAt);
    gain.gain.setValueAtTime(0.001, startAt);
    gain.gain.exponentialRampToValueAtTime(0.055, startAt + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, startAt + durationSec);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(startAt);
    osc.stop(startAt + durationSec + 0.03);
  });
}

export function stopMelodyPreview() {
  if (melodyStopFn) {
    melodyStopFn();
    melodyStopFn = null;
  }
}

export function playMelodyPreview(notes, optionsOrBpm = 110, onStep = null, onDone = null) {
  stopMelodyPreview();
  const opts =
    typeof optionsOrBpm === 'object' && optionsOrBpm !== null
      ? optionsOrBpm
      : { bpm: optionsOrBpm, onStep, onDone };

  const bpm = opts.bpm || 110;
  const countIn = Boolean(opts.countIn);
  const loop = Boolean(opts.loop);
  const playChords = opts.playChords !== false;
  const toneStyle = opts.toneStyle || 'default';
  const stepCb = opts.onStep || onStep;
  const countInCb = opts.onCountIn || null;
  const doneCb = opts.onDone || onDone;

  const ctx = getAudioContext();
  if (!ctx || !notes || notes.length === 0) {
    if (doneCb) doneCb();
    return () => {};
  }

  let cancelled = false;
  const timers = [];
  const beatSec = 60 / bpm;
  const beatMs = beatSec * 1000;

  const schedulePass = (withCountIn) => {
    if (cancelled) return;
    let offsetMs = 0;

    if (withCountIn) {
      for (let b = 1; b <= 4; b++) {
        const beat = b;
        timers.push(
          setTimeout(() => {
            if (cancelled) return;
            if (countInCb) countInCb(beat);
            playMetronomeClick(beat === 1);
          }, offsetMs)
        );
        offsetMs += beatMs;
      }
      timers.push(
        setTimeout(() => {
          if (!cancelled && countInCb) countInCb(0);
        }, offsetMs)
      );
    }

    notes.forEach((n, idx) => {
      const durSec = Math.max(0.15, (n.duration || 1) * beatSec);
      const startTimer = setTimeout(() => {
        if (cancelled) return;
        if (stepCb) stepCb(idx);
        if (playChords && n.chord) {
          playChordAccompaniment(n.chord, Math.max(0.8, durSec * 2));
        }
        if (n.pitch) {
          if (toneStyle === 'sonodrum') {
            playSonodrumTone(pitchToFreq(n.pitch), Math.max(0.7, durSec * 1.4));
          } else if (toneStyle === 'xylophone') {
            playXylophoneTone(pitchToFreq(n.pitch), Math.max(0.5, durSec * 1.1));
          } else {
            playReferenceTone(pitchToFreq(n.pitch), durSec * 0.9);
          }
        }
      }, offsetMs);
      timers.push(startTimer);
      offsetMs += durSec * 1000;
    });

    const endTimer = setTimeout(() => {
      if (cancelled) return;
      if (loop) {
        schedulePass(false);
      } else {
        melodyStopFn = null;
        if (doneCb) doneCb();
      }
    }, offsetMs + 120);
    timers.push(endTimer);
  };

  schedulePass(countIn);

  melodyStopFn = () => {
    cancelled = true;
    timers.forEach((t) => clearTimeout(t));
  };
  return melodyStopFn;
}

export async function startMicTuner(onReading, onError, lang = 'de') {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    onError(t(lang, 'micBlockedHttps'));
    return () => {};
  }

  let stream = null;
  let rafId = null;
  let closed = false;

  try {
    stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: false,
        noiseSuppression: false,
        autoGainControl: false
      }
    });

    const ctx = getAudioContext();
    const source = ctx.createMediaStreamSource(stream);
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 2048;
    source.connect(analyser);

    const buffer = new Float32Array(analyser.fftSize);
    let lastValidTime = 0;

    const tick = () => {
      if (closed) return;
      analyser.getFloatTimeDomainData(buffer);
      const freq = detectPitchYIN(buffer, ctx.sampleRate);
      if (freq && freq >= 65 && freq <= 1800) {
        lastValidTime = performance.now();
        onReading(freqToNoteInfo(freq));
      } else if (performance.now() - lastValidTime > 900) {
        onReading(null);
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
  } catch (err) {
    onError(
      err && err.name === 'NotAllowedError'
        ? t(lang, 'micDenied')
        : t(lang, 'micFailed', { msg: err?.message || 'Unknown error' })
    );
    return () => {};
  }

  return () => {
    closed = true;
    if (rafId) cancelAnimationFrame(rafId);
    if (stream) {
      stream.getTracks().forEach((t) => t.stop());
    }
  };
}
