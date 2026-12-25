# Changelog
## 0.14.0 – 25.12.2026 – Zehn Sprachen
- `i18n.js` (Anzeigeschicht) + `lang/en|tr|fr|es|it|pt|ru|ja|ar.js`, je 1.259 Texte, neu geschrieben statt wörtlich übersetzt
- Zahlen, Einheiten, Prozent, Monate, Mehrzahl und Namenslisten je Sprache; Japanisch zählt in 万/億; Arabisch gespiegelt (`dir=rtl`)
- `fit()` verkleinert zu lange Titel, Kennzahlen und Knöpfe
- Flaggen für Großbritannien, Frankreich und Spanien, kyrillische Schrift in `fonts/`

## 0.13.0 – 25.12.2026 – Neues Design und Tutorial
- `style.css`, `ui.js`, `game.js` neu aufgebaut; `html[data-lay]` = p/l/t/w (Handy hoch, Handy quer, Tablet, Laptop)
- Navigation (`navBar`), „Nächster Schritt“ (`nextStep`), Aktionsleiste (`.abar`), Schritt-Reiter antippbar, Wertänderung je Schritt (`specDeltas`)
- Eigene Liniensymbole (`li()` in art.js) statt Emojis, Schrift Jost lokal in `fonts/`
- `tutorial.js`: 12 Kapitel, jedes erscheint nur einmal (`autowerk.tut`)
- Entwurf fortsetzen; einzige Käufergruppe lässt sich nicht mehr versehentlich abwählen
- 3D-Lackfarben im richtigen Farbraum (sRGB)

## 0.12.4 – 23.12.2026 – Fenster schließen
- `modal()`: ✕ oben, Knopfleiste unten fest, Schließen per Tippen daneben/Esc; Neuigkeiten gekürzt

## 0.12.3 – 22.12.2026 – Preisregler, Lupe, Spielton
- Preis: eigene Zeigersteuerung (`#pknob`, `#ptrack`, `data-pstep`)
- Kein stilles `<audio>` mehr, `audioSession.type = ambient`; im Hintergrund wird der Ton angehalten
- Zweites schnelles Tippen: `touchstart` unterbunden (keine Lupe), Klick wird ersetzt

## 0.12.2 – 22.12.2026 – Autoname aus vier Bausteinen
- Modellname, Versionscode (`C.ver`), Motor (`C.badge`/`C.badgeTxt`), Linie: Auswahl oder freie Eingabe, ab dem Karosserie-Schritt (`nameCard`)
- `nextVer()` zählt Versionscodes bei neuer Generation weiter

## 0.12.1 – 22.12.2026 – Motor im Liniennamen
- Name = Modell + Motorkürzel (automatisch, `C.badge`) + Linie (optional); `fixNames()` stellt alte Spielstände um
- Neue Generation zählt „I“ richtig weiter (I → II) und benennt das alte Modell nicht mehr um

## 0.12.0 – 22.12.2026 – Wissenswertes, Scroll, Zoom
- `KNOW` (15 Wissens-Techs, Kategorie „Wissenswertes“), Info-Fenster zeigen Auswirkungen erst nach Erforschung; `w_market` schaltet Marktbewertungs-Chips frei
- `render()` behält Scrollpositionen (`scrollSnap`/`scrollRestore`), solange Bildschirm/Schritt gleich bleiben
- Motor-Schritt: `viewCar()` rechnet alle Werte mit dem ausgewählten statt dem eingebauten Motor; Kennwert-Namen umbrechen statt abschneiden
- Kein Doppeltipp-/Pinch-Zoom: viewport `maximum-scale=1`, `touch-action:manipulation`, `gesturestart` blockiert, Eingabefelder 16 px

## 0.11.0 – 22.12.2026 – Forschung vorziehen
- `researchCost`: Punkte ×1,4^Jahre, Geld = rp·25.000·Teuerung·(1,55^Jahre − 1), max. 15 Jahre
- `S.techEarly` verschiebt Jahresgrenzen zugehöriger Optionen (`avail`, `lockText`)
- Fans-Bonus und Meldung bei frühem Durchbruch

## 0.10.0 – 22.12.2026 – Info-Knöpfe
- `info.js`: Info-Fenster für alle Optionen, Regler, Qualität, Karosserie formen, Lackart, Belastungsgrenzen
- Vor-/Nachteile live berechnet (Vergleich mit Basisvariante und allen Varianten, Übernehmen per Antippen)
- Erklärungen für alle Kennwerte und Testwerte

## 0.9.0 – 22.12.2026 – Ausstattungslinien, Layout
- Ausstattungslinien (Trims) je Modell: gleiche Karosserie/Design, eigener Motor, Ausstattung, Klassen, Preis; Werkzeugkosten 25 %
- Käuferaufteilung innerhalb eines Modells je Region × Klasse (beste Linie gewinnt, Ergänzung +30 % je weitere Linie)
- Modelle-Seite nach Modellfamilien gruppiert, „Neue Generation“
- `.kv`-Raster repariert (Beschriftung behält Breite), Knopfreihen umbrechend, automatischer Überlappungstest in 7 Geräteformaten

## 0.8.1 – 22.12.2026 – Ton-Fix
- iOS: Wiedergabe trotz Lautlos-Schalter (audioSession „playback“ + stilles Audio-Element), Freischalten beim ersten Tippen
- Klangmodul als normales Skript geladen, Worklet aus dem Speicher (Blob), sonst ScriptProcessor
- „Ton testen“ in den Einstellungen

## 0.8.0 – 21.12.2026 – Realistischer Motorklang
- Prozeduraler Klang: Zündfolge je Zylinder, Krümmerlaufzeiten, Auspuff als Wellenleiter, Schalldämpfer
- Klang hängt ab von Zylinderzahl, Bauform (Reihe/V/Boxer, Cross-/Flat-Plane), Krümmer, Auspuff, Kat, Turbo, Ansaugung, Nockenwelle, Kraftstoff
- Turbo-Pfeifen und Schubumluftventil, Fehlzündungen im Schub, Drehzahlbegrenzer, Anlasser, Hallenhall
- Neuer Kraftstoff Diesel mit Nageln, Drehmoment unten, Drehzahlgrenze
- AudioWorklet (`engine-audio.js`), Ersatz per ScriptProcessor für ältere Browser

## 0.7.0 – 21.12.2026 – 3D-Ansicht für Autos und Motoren
- Autos als drehbares 3D-Modell mit Klarlack, Spiegelungen, Glas, Chrom, Leuchten, Radläufen und Reifen
- Ansichten Schräg, Seite, Front, Heck; Drehen/Zoomen per Finger oder Maus; Showroom-Drehteller
- Motoren in 3D: Block mit Rippen, Zylinderköpfe, Ventildeckel, Zündkabel, Ansaugung (Vergaser/Einspritzung), Turbo mit Ladeluftkühler, Krümmer, Katalysator, Riementrieb, Lüfter, Schwungrad, Motorständer – Reihe, V und Boxer
- Neue Lackarten: Uni, Metallic (ab 1955), Perleffekt (ab 1988), Matt (ab 2008)
- 2D-Schalter für die klassische Zeichnung; three.js r170 lokal eingebunden (MIT-Lizenz in vendor/)

## 0.6.1 – 21.12.2026 – App-Symbole für alle Geräte
- iOS/iPadOS, Android (inkl. maskable), Windows (favicon.ico, Kacheln), macOS (Symbol im macOS-Stil, Safari-Pinned-Tab)

## 0.6.0 – 21.12.2026 – Echte Proportionen, SUVs, Karosserie formen
- Alle 107 Designs mit Länge/Höhe nach echten Bestsellern und Ikonen ihrer Zeit
- Neue Karosserien Kompakt-SUV, Sport-SUV, Coupé-SUV
- SUV-Merkmale: Bodenfreiheit, Beplankung, große Felgen
- Karosserie formen (Länge, Höhe, Dachlinie, Haube, Bodenfreiheit) wie in Automation

## 0.5.0 – 21.12.2026 – Design-Generationen je Jahrzehnt
- 95 Design-Generationen für alle 15 Karosserien, freigeschaltet nach Jahr
- Epochentypische Merkmale von Ponton und Heckflosse bis Keilform, LED und E-Ära
- Neues Design = höhere Attraktivität, ältere Designs günstiger
- Epochentypische Felgen, Weißwandreifen und Chrom

## 0.4.0 – 21.12.2026 – Istanbul, Fabriken weltweit, Fahrzeugauswahl
- Neuer Hauptsitz Istanbul (Türkei)
- 12 Fabrikstandorte weltweit bauen (u. a. Istanbul, Mexiko-Stadt, Detroit, Wolfsburg, Shanghai)
- Transport/Zoll 8 % in Regionen ohne Werk oder Hauptsitz
- Fahrzeugauswahl als Bildergalerie, neue Karosserien Cabrio und Lange Limousine

## 0.3.0 – 21.12.2026 – Echte Flaggen, neue Logowahl, mehr Automation
- Echte Landesflaggen für alle Hauptsitze
- Logowahl mit Vorschau, Symbol-/Form-Galerie und Regenbogen-Farbreglern
- Qualitätsregler je Bereich, Motor-Reiter wie Automation, Belastungsgrenzen, Laufruhe
- Prüfstand mit großer Leistungskurve, Testwerte und Zielgruppen im Abschluss

## 0.2.0 – 19.12.2026 – Geräteanpassung
- Eigene Layouts für Handy hochkant/quer, Fold zu/auf, iPad hoch/quer und Laptop
- Handy: fester Fortfahren-Knopf, kompakte Werte, zweizeilige Kopfzeile
- Weltkarte wischbar mit Regionen-Leiste, Preisregler waagerecht, Meldungen unten rechts

## 0.1.0 – 19.12.2026 – Erste spielbare Version
- Firmengründung: Name, Logo (Symbol + Form + Farben), Hauptsitz, globales Ziel, Beruf
- Autobau Schritt für Schritt: Karosserie, Klassifizierung, Sicherheit, Motor, Getriebe, Fahrwerk, Reifen, Aussehen, Innenraum, Aerodynamik
- Motorbau wie in Automation: Bohrung, Hub, Nockenwelle, Ventile, Gemischaufbereitung, Turbo, Auspuff, Leistungs-/Drehmomentkurve, Probelauf mit Gaspedal und Motorklang
- Verkaufsregionen auf der Weltkarte mit Abgasnormen, Preis-Schieberegler, Produktion mit Auflage
- Büro mit laufender Zeit, Verkäufen, Forschung, Marketing, Fabrik, Motorsport, Finanzen und Zielen
- Speichern im Browser, installierbar (GitHub Pages)
