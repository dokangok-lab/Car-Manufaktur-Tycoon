# Autowerk Tycoon · v0.14.0

Wirtschaftsspiel im Browser: Gründe 1970 deine eigene Autofirma, konstruiere Autos und Motoren bis ins Detail und verkaufe sie weltweit.
Inspiriert von Car Company Tycoon (Ablauf) und Automation (Motorbau mit Bohrung, Hub, Nockenwelle, Turbo und Leistungskurve). Alle Grafiken, Namen und Texte sind eigene.

## Spielen auf GitHub Pages
1. Alle Dateien dieses Ordners ins Repository (Hauptverzeichnis) legen.
2. Settings → Pages → Branch `main`, Ordner `/ (root)`.
3. Seite öffnen – auf dem Handy „Zum Startbildschirm“ für Vollbild (quer).

Dateien: index.html, style.css, data.js (Spieldaten), calc.js (Berechnungen), art.js (Zeichnungen), ui.js (Bildschirme), info.js (Erklärungen), tutorial.js (Einführung), game.js (Zeit, Büro, Seiten), fonts/ (Jost, OFL-Lizenz), manifest.webmanifest, sw.js, icons/.
Spielstand: localStorage `autowerk.v1`, Tutorial-Status: `autowerk.tut`.

## Sprachen (ab v0.14.0)
Deutsch, English, Türkçe, Français, Español, Italiano, Português (Brasil), Русский, 日本語, العربية. Auswahl im Hauptmenü und in den Einstellungen, gespeichert in localStorage `autowerk.lang`; ohne Wahl gilt die Gerätesprache.
Das Spiel rechnet mit den deutschen Texten, `i18n.js` zeigt sie übersetzt an. Wörterbücher: `lang/<code>.js`. Schlüssel: fester Text, `# Autos` (# = Zahl) oder `{0} von {1}`; Werte dürfen `‹Einzahl/Mehrzahl›` enthalten. Fehlt ein Eintrag, bleibt der Text deutsch.

## App-Symbole
- iOS/iPadOS: `icons/apple-touch-icon*.png` (180/167/152/120)
- Android: `icons/icon-192.png`, `icons/icon-512.png`, `icons/maskable-*.png`
- Windows: `icons/favicon.ico`, `icons/mstile-*.png`, `browserconfig.xml`
- macOS: `icons/mac-icon-1024.png`, `icons/mac-icon-512.png`, `icons/safari-pinned-tab.svg`

## 3D-Ansicht (ab v0.7.0)
Autos und Motoren werden mit three.js (r170, MIT-Lizenz, lokal in `vendor/`) in 3D gezeigt. Ohne WebGL fällt das Spiel automatisch auf die 2D-Zeichnung zurück.

## Motorklang (ab v0.8.0)
`engine-audio.js` erzeugt den Klang im Browser aus den Motordaten (keine Tonaufnahmen): Zündimpulse je Zylinder → Krümmer → Auspuff-Wellenleiter → Schalldämpfer, dazu Ansaugung, Turbo, Diesel-Nageln.
