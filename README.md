# Nocturne – ein kinoreifes Theme für Jellyfin 12

Nocturne macht aus der Jellyfin-Weboberfläche einen dunklen, filmischen Streaming-Look:

- **Hero-Bereich** auf der Startseite: großes Hintergrundbild, links weich verschwommen, mit Titel-Logo, Infos, „Abspielen“ und „Mehr Infos“. Wechselt automatisch, mit Fortschrittsanzeige in den Punkten. Am Handy wischen, am PC mit den Punkten oder den Pfeiltasten wechseln.
- **Trailer im Hero**: nach ein paar Sekunden läuft der Trailer stumm anstelle des Standbilds (eigene Trailer-Dateien oder YouTube), mit Lautsprecher-Knopf.
- **Weiterschauen im Querformat** mit Fortschrittsbalken, Folgentitel und Restzeit – inklusive der nächsten Folgen deiner Serien.
- **Top-10-Zeile** mit großen Ziffern (neu hinzugefügt, nach Bewertung oder am meisten geschaut).
- **Neue Detailseite**: großes Hintergrundbild mit Logo, große Knöpfe „Abspielen“ / „Fortsetzen · S1 F2“ und „Trailer“, bei Serien Staffel-Tabs mit Folgenliste samt Vorschaubildern.
- **Anmeldeseite** mit wechselnden Hintergrundbildern aus deiner Bibliothek und Glas-Karte.
- **Navigationsleiste**: am PC eine schmale Icon-Leiste links, die beim Drüberfahren ausklappt. Am Handy eine Leiste unten (Startseite, Suche, Bibliotheken, Mehr).
- **Eigene Icons**: ein durchgehendes Icon-Set (167 Icons), das Jellyfins Standard-Icons überall ersetzt – auch im Player und im Dashboard.
- **Player**: Titel-Logo unten links, Fortschrittsbalken in der Akzentfarbe, großer Play-Knopf, Menüs im Glas-Look, passender „Intro überspringen“-Knopf.
- **Neuer Look überall**: eigene Schriften (Outfit, Inter), dunkle Farben mit Akzentfarbe, abgerundete Karten mit Hover-Effekt, Detailseiten mit Hintergrundbild, das sanft in die Seite übergeht.
- **Einstellungen im Dashboard** (Dashboard → Plugins → Nocturne Theme).

Gebaut und getestet für **Jellyfin 12.x** mit dem Standard-Layout („Auto“).

![Nocturne](assets/logo.png)

## Wo es wirkt

| Gerät | Wirkt? |
|---|---|
| Browser (PC, Mac, Tablet) | ✅ |
| Jellyfin-App für Android | ✅ (die App zeigt die Weboberfläche des Servers) |
| Jellyfin Media Player (Desktop) | ✅ |
| Apple TV, Swiftfin, Android TV, Smart-TV-Apps | ❌ Diese Apps haben eine eigene Oberfläche, die kein Theme verändern kann. |

## Voraussetzungen

- Jellyfin **12.x**
- Plugin **File Transformation** (aus dem gleichen Plugin-Katalog wie Media Bar)

## Installation über den Plugin-Katalog (empfohlen)

1. **Media Bar deaktivieren**: Dashboard → Plugins → Media Bar → *Deaktivieren* (oder deinstallieren). Sonst laufen zwei Slider übereinander. **File Transformation bleibt installiert.**
2. Dashboard → Plugins → **Repositories** (Zahnrad bzw. „Verwalten“) → **+** und eintragen:
   - Name: `Nocturne`
   - URL: `https://raw.githubusercontent.com/rawkhawk0663/jellyfin-plugin-nocturne/main/manifest.json`
3. Dashboard → Plugins → **Katalog** → **Nocturne Theme** → *Installieren*.
4. Server bzw. Container neu starten (`docker restart jellyfin`).
5. Browser neu laden (Strg+F5). In der Android-App die App einmal komplett schließen und neu öffnen.

Updates erscheinen danach wie bei jedem anderen Plugin im Dashboard.

## Manuelle Installation (ohne Katalog)

1. ZIP von der [Releases-Seite](https://github.com/rawkhawk0663/jellyfin-plugin-nocturne/releases) laden.
2. Im Plugin-Ordner (dort, wo `File Transformation_…` liegt; bei `jellyfin/jellyfin` meist `<config-volume>/plugins/`, bei linuxserver `<config-volume>/data/plugins/`) einen Ordner `Nocturne Theme_<version>` anlegen und das ZIP hineinentpacken.
3. Container neu starten.

## Einstellungen

Dashboard → Plugins → Nocturne Theme:

- Theme an/aus, Akzentfarbe
- Navigationsleiste an/aus, „Meine Medien“-Zeile ausblenden
- Hero: an/aus, Quelle (zufällig, zuletzt hinzugefügt, Favoriten, eine bestimmte Sammlung), Filme und/oder Serien, Anzahl, Sekunden pro Titel, Gesehenes weglassen
- Hero-Trailer an/aus, YouTube-Trailer als Ersatz an/aus (eigene Trailer wie `Film-trailer.mkv` haben Vorrang; Trailer laufen nur am PC)
- „Weiterschauen“ im Querformat an/aus (ersetzt Jellyfins Zeilen „Weiterschauen“ und „Als Nächstes“)
- Top 10: an/aus, sortiert nach neu hinzugefügt, Bewertung oder „am meisten geschaut“ (zählt die Wiedergaben **aller** Benutzer zusammen; jeder sieht trotzdem nur, worauf er Zugriff hat), Filme und/oder Serien
- Neue Detailseite an/aus
- Hintergrundbilder auf der Anmeldeseite an/aus. Achtung: Diese Bilder (nur Hintergründe, keine Titel) sind auch für Leute sichtbar, die nicht angemeldet sind.

Tipp: Lege eine Sammlung „Startseite“ an und wähle sie als Quelle, dann bestimmst du selbst, was oben läuft.

## Deinstallieren

Ordner `Nocturne Theme_…` löschen und den Container neu starten. Jellyfin sieht danach wieder aus wie vorher.

## Neue Version veröffentlichen

1. In `CHANGELOG.md` oben einen Abschnitt `## 1.0.1.0` mit den Änderungen ergänzen.
2. In `VERSION` die Nummer erhöhen (Jellyfin braucht vier Stellen, z. B. `1.0.1.0`).
3. Nach `main` pushen.

Die GitHub Action baut dann das Plugin, legt Tag und Release an und trägt die Version in `manifest.json` ein. Jellyfin zeigt das Update danach im Dashboard an. Alternativ: auf GitHub unter *Actions → Release → Run workflow*.

## Selbst bauen

Benötigt das .NET 10 SDK:

```bash
./build.sh 1.0.0.0
```

Das ZIP landet in `dist/`.

Icons ändern: `icons/icons.js` bearbeiten und `node scripts/build-icons.js` ausführen (Vorschau aller Icons: `node scripts/build-icons.js --preview vorschau.html`).

## Aufbau

```
web/nocturne.css        Design (Farben, Schriften, Leiste, Hero, Karten, Detailseiten)
web/nocturne.js         Navigationsleiste, Hero-Bereich, Player-Titel
web/nocturne-icons.css  Icon-Set (erzeugt, nicht von Hand ändern)
icons/icons.js          Quelle aller Icons (SVG auf 24er-Raster)
scripts/build-icons.js  erzeugt nocturne-icons.css: node scripts/build-icons.js
web/fonts/              Outfit & Inter (SIL Open Font License)
manifest.json           Plugin-Repository für Jellyfin (wird von der Action gepflegt)
VERSION, CHANGELOG.md   aktuelle Version und Änderungen
.github/workflows/      Release-Automatik
src/…                   .NET-Plugin: liefert die Dateien unter /Nocturne/ aus,
                        fügt sie über File Transformation in index.html ein,
                        Einstellungsseite im Dashboard
```

Lizenz: MIT. Die Schriften stehen unter der SIL Open Font License 1.1 (siehe `licenses/`).
