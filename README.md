# Tono

Offline-fähige Web-App (PWA) für Gitarre, Klavier und Sopran-Blockflöte inklusive Stimmgerät und Übungsfunktionen

## Funktionen

- **Instrumente:** Umschaltbar zwischen Gitarre, Klavier und Blockflöte (Barock / Deutsch)
- **Live-Abspielen:** Tempo-Regler (50 - 125 %), 4er-Einzähler, Loop und Akkord-Begleitung
- **Gitarren-Kapo:** Automatischer Kapodaster-Vorschlag gegen schwere Barré-Griffe
- **Blockflöten-Kontrolle:** Mikrofon prüft gespielte Melodietöne Schritt für Schritt
- **Notenständer:** Seitenleiste ausblenden, Display wach halten, Tonnamen DE (`H/B`) / INT (`B/Bb`)
- **Teilen:** Eigene Lieder als JSON exportieren und wieder importieren
- **Stimmgerät:** Chromatisch sowie Voreinstellungen für Gitarre und Blockflöte

## Lokal starten

```bash
node server.mjs
```

Danach im Browser öffnen: `http://localhost:3005`

## Kostenlos über GitHub Pages (`https://wheener.github.io/tono/`)

1. Repository `tono` auf GitHub anlegen und diesen Ordner auf `main` pushen
2. Unter **Settings - Pages** als Source **GitHub Actions** wählen
3. Der Workflow `.github/workflows/pages.yml` veröffentlicht die App automatisch per HTTPS

## Als Android-APK verpacken

Mit **Capacitor** (`npx cap init`, `npx cap add android`) lässt sich der Web-Ordner direkt als eigenständige Android-App ohne Server bauen
