# Nocturne – ein kinoreifes Theme für Jellyfin 12

Nocturne macht aus der Jellyfin-Weboberfläche einen dunklen, filmischen Streaming-Look:

- **Hero-Bereich** auf der Startseite: großes Hintergrundbild, links weich verschwommen, mit Titel-Logo, Infos, „Abspielen“ und „Mehr Infos“. Wechselt automatisch, mit Fortschrittsanzeige in den Punkten. Am Handy wischen, am PC mit den Punkten oder den Pfeiltasten wechseln.
- **Trailer im Hero**: nach ein paar Sekunden läuft der Trailer stumm anstelle des Standbilds (eigene Trailer-Dateien oder YouTube), mit Lautsprecher-Knopf.
- **Weiterschauen im Querformat** mit Fortschrittsbalken, Folgentitel und Restzeit – inklusive der nächsten Folgen deiner Serien.
- **Top-10-Zeile** mit großen Ziffern (neu hinzugefügt, nach Bewertung oder am meisten geschaut).
- **Neue Detailseite** im Stil des Heros: Hintergrundbild über den ganzen Bildschirm mit Logo, Infos, Inhaltsangabe, großen Knöpfen „Abspielen“ / „Fortsetzen · S1 F2“ und „Trailer“. Darunter Karten mit Details und Ton/Untertitel, runde Besetzungsbilder, bei Serien Staffel-Tabs mit Folgenliste samt Vorschaubildern.
- **Kino-Player**: Titel oben, grosse Steuerung in der Mitte, beschriftete Knöpfe (Tempo, Folgen, Audio & Untertitel, Nächste Folge), Folgen-Panel, Bildschirmsperre und Doppeltippen zum Spulen. Am Computer umschaltbar auf das klassische Layout.
- **Bewertungen** mit Daumen („Nicht mein Ding“, „Gefällt mir“, „Lieben“) im Player und auf der Detailseite, gespeichert in Jellyfins eigener Bewertung pro Benutzer.
- **Sleep-Timer** im Player, im Mini-Player und in der Warteschlange: 15–90 Minuten, „Ende der Folge“ oder „Ende des Titels“, mit sanftem Ausblenden – auch für Musik und Hörbücher und bei gesperrtem Bildschirm. Jellysleep wird nicht mehr gebraucht.
- **Intro & Abspann überspringen** mit Zeitmarken aus der Community-Datenbank TheIntroDB – ohne weiteres Plugin.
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
- Hero-Trailer an/aus, YouTube-Trailer als Ersatz an/aus (eigene Trailer wie `Film-trailer.mkv` haben Vorrang), Trailer auch am Handy an/aus
- „Weiterschauen“ im Querformat an/aus (ersetzt Jellyfins Zeilen „Weiterschauen“ und „Als Nächstes“)
- Top 10: an/aus, sortiert nach neu hinzugefügt, Bewertung oder „am meisten geschaut“ (zählt die Wiedergaben **aller** Benutzer zusammen; jeder sieht trotzdem nur, worauf er Zugriff hat), Filme und/oder Serien
- Neue Detailseite an/aus
- Player: Kino-Layout an/aus, Standard-Layout am Computer (Kino oder klassisch), Doppeltippen zum Spulen, Bewertungen (Daumen)
- Sleep-Timer an/aus
- Ton im Hintergrund (experimentell, siehe unten)
- TheIntroDB an/aus, welche Marken (Intro, Rückblick, Abspann, Vorschau), optionaler API-Schlüssel
- Hintergrundbilder auf der Anmeldeseite an/aus. Achtung: Diese Bilder (nur Hintergründe, keine Titel) sind auch für Leute sichtbar, die nicht angemeldet sind.

### Ton im Hintergrund (experimentell)

Der Web-Player (Browser und Android-App) hält ein Video an, sobald der Bildschirm gesperrt wird. Mit dieser Option schaltet Nocturne dann auf eine reine Tonspur derselben Folge an derselben Stelle um. Beim Entsperren springt das Video dorthin, wo der Ton war, und läuft weiter. Der Sleep-Timer funktioniert auch währenddessen.

- Standardmäßig aus. Der ganze Code steckt in `web/nocturne-bgaudio.js` und wird nur geladen, wenn die Option an ist. Ausschalten stellt das vorherige Verhalten wieder her.
- Ob es klappt, hängt vom Gerät ab: Manche Browser oder Akku-Sparmodi lassen im Hintergrund keinen Ton starten. Dann bleibt das Video einfach pausiert, wie ohne Option.
- Solange der Bildschirm gesperrt ist, sieht Jellyfin die Folge als pausiert. Der Fortschritt wird beim Entsperren aktualisiert.
- Der Ton wird auf dem Server live in MP3 umgewandelt, das braucht etwas CPU.

### Intro & Abspann überspringen (TheIntroDB)

Nocturne holt die Zeitmarken von [theintrodb.org](https://theintrodb.org) und speichert sie als Jellyfin-*Media Segments*. Dann zeigt Jellyfin den Knopf „Intro überspringen“ – im Browser, in der Android-App und in allen Apps, die Media Segments unterstützen.

- Die Marken werden **nicht beim Abspielen** geholt, sondern beim Bibliotheksscan bzw. mit der geplanten Aufgabe **Dashboard → Geplante Aufgaben → „Media Segment Scan“**. Nach dem Update diese Aufgabe einmal starten.
- Übertragen werden nur IDs (TVDB/TMDB/IMDb), Staffel, Folge und Laufzeit – keine Dateinamen oder Benutzerdaten.
- Am zuverlässigsten mit **TVDB-Metadaten** für Serien. Wenn deine Datei eine andere Fassung ist (anderer Schnitt, PAL), können die Zeiten ein paar Sekunden abweichen.
- Ohne API-Schlüssel sind es 5.000 Abfragen pro Tag. Läuft parallel schon das Plugin *Intro Skipper* oder *TheIntroDB*, kannst du die Funktion hier ausschalten.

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
