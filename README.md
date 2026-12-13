# Tono

Offline-capable Progressive Web App (PWA) for 10 instruments (guitar 1/2-4/4, ukulele, piano, soprano recorder, Sonodrum, trumpet, saxophone, children's violin, harmonica, and xylophone/glockenspiel) with sheet music, interactive playback, and a built-in chromatic tuner

**Live App:** [https://wheener.github.io/tono/](https://wheener.github.io/tono/)

## Features

- **Switchable Instruments (10):** Guitar (1/2, 3/4, 4/4), Ukulele (`G-C-E-A`), Piano, Soprano Recorder (Baroque & German), Sonodrum (C & D major, 8 / 11 / 15 tongues), Trumpet (Bb & solo), Saxophone (Alto Eb & Tenor Bb), Children's Violin (1/4 - 4/4, 1st position), C Major Harmonica, and Xylophone / Glockenspiel (colored C major & chromatic)
- **Sonodrum Numbered Notes (Jianpu):** Interactive circular tongue drum layout with warm steel-drum synthesis and 1-click auto-transpose to fit diatonic scales
- **31 Built-In Songs:** German and English children's songs, classics, and Christmas carols with full melody, chords, and lyrics
- **Interactive Playback:** Adjustable tempo (50 - 125 %), 4-beat count-in, loop mode, chord accompaniment, and live note highlighting
- **Guitar Capo Assistant:** Automatically suggests capo frets to avoid difficult barre chords
- **Recorder Pitch Check:** Live microphone practice mode verifies played notes step by step
- **Music Stand Ready:** Toggleable sheet music, key transposer (-6 to +6), DE (`H/B`) / INT (`B/Bb`) note naming, DE / EN UI language switch, Wake Lock, and stand mode
- **Built-In Tuner:** Chromatic tuner plus presets for guitar (`E-A-D-G-B-E`) and C-major soprano recorder
- **Custom Songs:** Add ChordPro or ABC songs locally and share via JSON export/import

## Run Locally

```bash
node server.mjs
```

Open `http://localhost:3005` in your browser

## Run Tests

```bash
node --test test/engine.test.mjs
```

## Deploy to GitHub Pages

1. Push to the `main` branch on GitHub
2. Under **Settings - Pages**, select **GitHub Actions** as the source
3. The workflow `.github/workflows/pages.yml` deploys automatically over HTTPS

## Package as Android APK

Use **Capacitor 6** (`npx cap init`, `npx cap add android`) to bundle the web folder into a standalone offline Android APK
