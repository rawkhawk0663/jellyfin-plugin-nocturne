# Changelog

Neue Version: Abschnitt oben ergänzen, Nummer in `VERSION` erhöhen, nach `main` pushen.
Die GitHub Action baut dann das Plugin, legt das Release an und trägt es in `manifest.json` ein.

## 1.4.6.0

- "Next episode" at the end of an episode no longer covers the credits: a small pill with a countdown ring on phones, a mini card with picture and episode title on larger screens.

## 1.4.5.0

- Player on phones (landscape): smaller "Skip intro" pill placed just above the seek bar, so it no longer covers the +30 button.
- Player on phones: slightly smaller rating, top-bar and centre buttons.
- "Fetching additional data" is now a small spinning icon (on desktop with a short label) instead of a wrapped three-line text.

## 1.4.4.0

- Schnellerer Start: Menü, Spotlight und die Reihen „Weiterschauen“ und „Top 10“ erscheinen jetzt zusammen mit der Startseite statt einen Moment später.
  - Nocturne merkt sich Einstellungen, Menü, Spotlight und Reihen vom letzten Mal und zeigt sie sofort; die frischen Daten werden im Hintergrund geladen und ersetzen sie.
  - Die Anfragen an den Server starten, sobald du angemeldet bist, nicht erst wenn Jellyfin die Startseite fertig gezeichnet hat. Das erste Spotlight-Bild wird schon vorab geladen.
  - Doppelte Anfragen beim Öffnen der Startseite fallen weg.

## 1.4.3.0

- Weniger Speicher auf der Startseite: Der unscharfe Hintergrund hinter den grossen Slides nutzt ein kleines Bild statt des Vollbilds (pro Slide rund 8 MB weniger Bildspeicher), und das Hintergrundbild wird nur so gross geladen, wie der Bildschirm es braucht.
- Weniger Rechenarbeit: Nocturne misst die Seite nicht mehr bei jeder kleinen Änderung neu und überspringt im Player die Uhrzeit-Anzeigen, die sich mehrmals pro Sekunde ändern.
- Nocturne-Dateien bleiben im Browser-Speicher, bis eine neue Version kommt: weniger Anfragen beim Öffnen von Jellyfin.

## 1.4.2.0

- Behoben: Kino-Layout fehlte in der Jellyfin-Desktop-App. Die App hält die Seite im eigenen Speicher fest; Nocturne lädt sie nach einem Plugin-Update jetzt einmal selbst neu und holt den Player immer in der installierten Version.
- Behoben: Das Sleep-Timer-Menü ging am quer gehaltenen Handy nach unten aus dem Bild. Es öffnet sich jetzt dort, wo Platz ist, bei wenig Höhe zweispaltig.

## 1.4.1.0

- Behoben: Die Bildschirmsperre liess sich auf Touch-Geräten nicht mehr entsperren.
- Behoben: Titel, Bewertung und „Folgen“ fehlten im Player, wenn umgewandelt (HLS) abgespielt wird, z. B. am Handy.
- Knopfleiste bleibt einzeilig: Knöpfe anderer Plugins kommen nach rechts, und wenn der Platz nicht reicht, zeigen die Knöpfe nur noch Symbole.

## 1.4.0.0

- Neuer Player im Kino-Layout: Titel oben links, Zurück/Play/Vorspulen gross in der Mitte (mit Sekunden im Symbol), Fortschrittsbalken über die ganze Breite mit Restzeit, unten beschriftete Knöpfe für Tempo, Folgen, Audio & Untertitel, Nächste Folge und Sleep-Timer.
- Folgen-Panel im Player: Staffeln als Tabs, Folgen mit Bild und Fortschritt, die aktuelle ist markiert. Antippen startet die Folge.
- Audio & Untertitel in einem gemeinsamen Panel mit zwei Spalten.
- Tempo-Wahl von 0,5× bis 2× direkt im Player.
- Bildschirmsperre: sperrt alle Berührungen, z. B. beim Halten des Handys. Antippen zeigt den Knopf zum Entsperren.
- Doppeltippen links oder rechts spult zurück oder vor, jeder weitere Tipp nochmal (mit Animation).
- Bewertungen: „Nicht mein Ding“, „Gefällt mir“ und „Lieben“ im Player und auf der Detailseite, dort mit „x % gefällt das“ über alle Benutzer. Gespeichert in Jellyfins eigener Bewertung pro Benutzer, bei Serien für die ganze Serie.
- Am Computer lässt sich das Layout im Player umschalten (Kino oder klassisch), die Wahl gilt für den Browser. Den Standard legst du in den Einstellungen fest.

## 1.3.1.0

- Sleep-Timer jetzt auch für Musik und Hörbücher: Mond-Knopf im Mini-Player und in der Warteschlange, mit „Ende des Titels“.
- Sleep-Timer läuft zuverlässig weiter, wenn der Bildschirm gesperrt oder der Browser im Hintergrund ist, und stoppt danach auch die automatisch startende nächste Folge bzw. den nächsten Titel.
- Experimentell, standardmäßig aus: „Ton im Hintergrund“. Wird am Handy während eines Videos der Bildschirm gesperrt, läuft der Ton weiter; beim Entsperren springt das Video an die Stelle, bis zu der gehört wurde.

## 1.3.0.0

- Neue Detailseite: Hintergrundbild über den ganzen ersten Bildschirm mit Logo, Infos, Inhaltsangabe und Knöpfen im selben Stil wie der Hero der Startseite. Darunter Karten für Details (Regie, Studios, Genres …) und Video/Ton/Untertitel, Links als Chips, Besetzung mit runden Bildern.
- Sleep-Timer im Player (Mond-Knopf): 15–90 Minuten oder „Ende der Folge“ (stoppt beim Abspann, wenn bekannt). Blendet den Ton sanft aus und verhindert, dass die nächste Folge startet. Ersetzt das Plugin Jellysleep.
- Intro, Rückblick, Abspann und Vorschau überspringen mit Zeitmarken von TheIntroDB (theintrodb.org) – direkt im Plugin, als Jellyfin-Media-Segments.
- Trailer im Hero auf Wunsch auch am Handy (Einstellung, standardmäßig aus).
- „Nächste Folge“-Karte und Lautstärke-Anzeige im Player im Glas-Look.
- Behoben: Serienseiten sprangen beim Öffnen nach unten.

## 1.2.0.0

- „Weiterschauen“ im Querformat: mit Fortschrittsbalken, Folgentitel und Restzeit, enthält auch die nächsten Folgen deiner Serien.
- Neue Top-10-Zeile mit großen Ziffern (neu hinzugefügt, nach Bewertung oder am meisten geschaut).
- Trailer im Hero: startet nach ein paar Sekunden stumm statt des Standbilds, mit Lautsprecher-Knopf. Eigene Trailer-Dateien haben Vorrang, sonst YouTube.
- Neue Detailseite: großes Hintergrundbild mit Logo, große Knöpfe „Abspielen“/„Fortsetzen“ und „Trailer“, Staffel-Tabs mit Folgenliste und Vorschaubildern.
- Anmeldeseite mit wechselnden Hintergrundbildern aus der Bibliothek und Glas-Karte.
- „Intro überspringen“-Knopf im Stil des Players.
- Neue Einstellungen für alle Funktionen im Dashboard.

## 1.1.0.0

- Eigenes Icon-Set „Nocturne“ (167 Icons) ersetzt Jellyfins Material-Icons überall: Startseite, Menüs, Detailseiten, Dashboard und im Player.
- Neuer Player-Look: Titel-Logo und Infos unten links, Fortschrittsbalken in der Akzentfarbe (wird beim Drüberfahren dicker), großer weißer Play/Pause-Knopf, runde Buttons, längerer weicher Verlauf.
- Menüs im Player (Einstellungen, Untertitel, Tonspur) als Glas-Popover mit runden Ecken.
- Mini-Player für Musik im Glas-Look.
- Detailseite am PC zeigt das Hintergrundbild wieder (fehlte seit 1.0.0.0).
- „Gesehen“-Haken in der Akzentfarbe statt Rot.

## 1.0.1.0

- Eigene Icons für alle Bibliothekstypen in der Navigationsleiste (u. a. fehlte das Icon bei Musik-Bibliotheken).
- Die ausgeklappte Leiste läuft jetzt weich in den Hero-Bereich aus, statt den Text hart abzuschneiden.

## 1.0.0.0

Erste Version: Hero-Bereich auf der Startseite, Navigationsleiste (PC links, Handy unten), neuer dunkler Look, Einstellungsseite im Dashboard.
