/* Autowerk Tycoon – Spieldaten
   y = ab welchem Jahr verfügbar, r = nötige Forschung (id aus TECH) */
const APP_VERSION = '0.14.0';
const CHANGELOG = [
  {v:'0.14.0', d:'25.12.2026', t:'Zehn Sprachen', items:[
    'Das ganze Spiel in Deutsch, Englisch, Türkisch, Französisch, Spanisch, Italienisch, Portugiesisch, Russisch, Japanisch und Arabisch',
    'Texte sind für jede Sprache neu geschrieben, mit passenden Zahlen, Einheiten, Monaten und Namensvorschlägen',
    'Arabisch läuft von rechts nach links, die Oberfläche ist gespiegelt',
    'Wechsel jederzeit: Hauptmenü oder Einstellungen → Sprache; der Spielstand läuft weiter',
    'Lange Titel und Zahlen passen sich auf kleinen Geräten automatisch an'
  ]},
  {v:'0.13.0', d:'25.12.2026', t:'Neues Design und Tutorial', items:[
    'Komplett neue Oberfläche mit eigener Schrift und eigenen Symbolen, getrennt aufgebaut für Hochformat, Querformat, Tablet und Laptop',
    'Feste Navigation: unten auf dem Handy, links auf Tablet und Laptop',
    'Büro zeigt Ihr neuestes Auto und den nächsten sinnvollen Schritt',
    'Autobau: „Weiter“ und Kosten immer sichtbar, fertige Schritte direkt antippbar',
    'Werte zeigen sofort in Grün oder Rot, was sich im Schritt geändert hat',
    'Farbfelder für den Lack; Farben im 3D-Modell stimmen jetzt mit der Auswahl überein',
    'Angefangenes Auto später weiterbauen',
    'Tutorial mit Max Berger durch das erste Auto – erscheint nur einmal, in den Einstellungen wieder aufrufbar'
  ]},
  {v:'0.12.4', d:'23.12.2026', t:'Neuigkeiten lassen sich wieder schließen', items:[
    'Fenster haben oben ein ✕ und unten einen Knopf, die beim Scrollen immer sichtbar bleiben',
    'Tippen neben das Fenster schließt es ebenfalls',
    'Neuigkeiten zeigen die letzten 5 Versionen, ältere sind zum Aufklappen'
  ]},
  {v:'0.12.3', d:'22.12.2026', t:'Preisregler, Lupe und Spielton', items:[
    'Verkaufspreis im Querformat einstellbar: Griff in der Mitte ziehen, sichtbare Reglerleiste oder − / ＋ (gedrückt halten = schneller)',
    'Marktpreis als gelber Strich auf der Reglerleiste (mit Verkaufsabteilung)',
    'Keine Text-Lupe und keine Textauswahl mehr bei Doppeltippen und Halten, zum Beispiel auf dem Gaspedal',
    'Motorsound gehört nur zum Spiel: keine Anzeige im Musikplayer, eigene Musik läuft weiter, im Hintergrund ist Stille',
    'Prüfstand im Querformat: Gaspedal vollständig sichtbar'
  ]},
  {v:'0.12.2', d:'22.12.2026', t:'Autoname aus vier Bausteinen', items:[
    'Name = Modellname + Versionscode + Motor + Linie, z. B. „Rüzgar“ + „I“ + „1.8L“ + „Comfort“',
    'Jeder Baustein lässt sich antippen oder selbst eintragen (z. B. Versionscode „R12“, Motor „18i“)',
    'Der Name lässt sich schon beim ersten Schritt festlegen und vor dem Verkauf jederzeit ändern',
    'Neue Generation zählt den Versionscode weiter: I → II, 3 → 4, R12 → R13'
  ]},
  {v:'0.12.1', d:'22.12.2026', t:'Motor gehört zum Namen der Linie', items:[
    'Der Name besteht jetzt aus Modell + Motor + Linie, z. B. „Rüzgar I“ + „1.8L“ + „Comfort“',
    'Das Motorkürzel kommt automatisch vom eingebauten Motor; Schreibweise wählbar (1.8L, 1.8, PS oder ohne)',
    'Die Linie ist freiwillig: „1.2L“ und „1.8L“ allein reichen als zwei Varianten',
    'Vorhandene Modelle mit Hubraum im Namen werden automatisch umgestellt'
  ]},
  {v:'0.12.0', d:'22.12.2026', t:'Wissenswertes, Scroll- und Zoom-Fix', items:[
    'Neuer Forschungsbereich „Wissenswertes“ mit 15 Themen (z. B. Kraftstoff & Gemisch, Fahrwerk & Bremsen, Marktforschung)',
    'Info-Fenster: Die Erklärung ist immer sichtbar, die genauen Auswirkungen (▲/▼ mit Zahlen) erst nach der passenden Wissens-Forschung',
    '„Marktforschung“ zeigt zusätzlich, wie sich jede Wahl auf die Marktbewertung Ihrer Zielgruppen auswirkt',
    'Wissen lässt sich wie jede Forschung vorziehen',
    'Motor-Auswahl: Spezifikationen, Kosten, Leistungskurve und Marktbewertung gehören jetzt immer zum gerade ausgewählten Motor',
    'Namen der Kennwerte werden auf dem Handy nicht mehr abgeschnitten',
    'Beim Antippen weiter unten springt die Seite nicht mehr nach oben',
    'Kein versehentliches Zoomen mehr durch Doppeltippen oder Zwei-Finger-Geste (außer in der 3D-Ansicht)'
  ]},
  {v:'0.11.0', d:'22.12.2026', t:'Forschung vorziehen', items:[
    'Technik aus der Zukunft lässt sich früher erforschen – bis zu 15 Jahre im Voraus',
    'Je Jahr Vorsprung kostet es 1,4-mal so viele Forschungspunkte, dazu Geld, das mit jedem Jahr stark steigt',
    'Beispiel Luxusklasse (normal 100 Punkte, ab 1974) im Jahr 1970: 1 Jahr früher 140 Punkte + 1,4 Mio., 4 Jahre früher 384 Punkte + 11,9 Mio.',
    'Zugehörige Teile (z. B. spätere Airbag- oder Motorvarianten) werden um dieselbe Zahl Jahre früher verfügbar',
    'Frühe Durchbrüche bringen zusätzliche Fans und eine Meldung „… Jahre vor der Konkurrenz“'
  ]},
  {v:'0.10.0', d:'22.12.2026', t:'Info-Knöpfe für alles', items:[
    'Jede Einstellung hat einen ⓘ-Knopf: Was ist das, was bewirkt es?',
    'Vorteile ▲ (grün) und Nachteile ▼ (rot) werden live aus Ihrem aktuellen Auto bzw. Motor berechnet',
    'Liste aller Varianten mit ihren Vor- und Nachteilen gegenüber Ihrer Wahl – antippen zum Übernehmen',
    'Schieberegler zeigen, was Erhöhen und Verringern bewirkt; Qualitätsregler zeigt +5 / −5',
    'Werte links (Leistung, Verbrauch …) und Testwerte im Abschluss lassen sich antippen und erklären sich'
  ]},
  {v:'0.9.0', d:'22.12.2026', t:'Ausstattungslinien und Layout-Überarbeitung', items:[
    'Neu: Ausstattungslinien – dasselbe Modell in mehreren Varianten (z. B. Basis, Comfort, Sport, Luxus) gleichzeitig verkaufen',
    'Eine neue Linie übernimmt Karosserie und Design; Motor, Getriebe, Fahrwerk, Ausstattung, Zielgruppe und Preis sind frei wählbar',
    'Produktionsausstattung für eine neue Linie kostet nur ein Viertel',
    'Kunden wählen die passende Linie: Linien für verschiedene Zielgruppen ergänzen sich, ähnliche Linien nehmen sich Käufer weg',
    'Modelle-Seite zeigt jedes Modell mit allen Linien; „Neue Version“ heißt jetzt „Neue Generation“',
    'Werte-Listen überarbeitet: Beschriftungen überlappen nicht mehr mit langen Werten (z. B. vielen Regionen)',
    'Alle Seiten auf iPhone, Fold, iPad und Laptop in Hoch- und Querformat automatisch auf Überlappungen geprüft'
  ]},
  {v:'0.8.1', d:'22.12.2026', t:'Ton-Fix für iPhone und iPad', items:[
    'Motorklang ist jetzt auch hörbar, wenn das iPhone auf lautlos steht',
    'Klangmodul wird nicht mehr nachgeladen, sondern startet direkt – funktioniert auch in der Vorschau',
    'Neuer Knopf „Ton testen“ in den Einstellungen'
  ]},
  {v:'0.8.0', d:'21.12.2026', t:'Realistischer Motorklang', items:[
    'Neuer Motorklang, der aus dem Motor berechnet wird statt einem Piepton: jeder Zylinder zündet einzeln in seiner Zündfolge',
    'Abgasstöße laufen durch Krümmer, Sammler, Auspuffrohr und Schalldämpfer – Krümmer, Auspuff, Kat und Turbo verändern den Klang',
    'V8 mit Cross-Plane-Kurbelwelle blubbert, Boxer mit ungleichen Krümmern brabbelt, Reihensechser klingt seidig',
    'Turbo pfeift beim Aufladen und zischt beim Gaswegnehmen; Sportauspuff knallt im Schub und am Begrenzer',
    'Neuer Kraftstoff Diesel (ab 1950): nagelt hörbar, viel Drehmoment unten, sparsam, niedrige Drehzahl',
    'Motor starten mit Anlasser-Geräusch, Leerlauf mit leichtem Unrundlauf, Drehzahlbegrenzer, kurzer Hallenhall',
    'Elektromotoren surren mit Getriebe- und Wechselrichter-Ton'
  ]},
  {v:'0.7.0', d:'21.12.2026', t:'Neue 3D-Ansicht für Autos und Motoren', items:[
    'Autos werden als echtes 3D-Modell gezeigt: Lack mit Klarlack-Glanz, Spiegelungen, Glas, Chrom, Leuchten und Reifen',
    'Drehen mit Finger oder Maus, zoomen mit zwei Fingern oder dem Mausrad; Ansichten Schräg, Seite, Front und Heck',
    'Motoren in 3D: Block, Zylinderköpfe, Ventildeckel, Zündkerzen, Ansaugbrücke, Vergaser oder Einspritzung, Turbo und Krümmer – Reihe, V und Boxer sichtbar',
    'Der Motor baut sich Schritt für Schritt auf, so wie Sie ihn konstruieren',
    'Neu: Lackarten Uni, Metallic (ab 1955), Perleffekt (ab 1988) und Matt (ab 2008) – mit Einfluss auf Attraktivität, Prestige und Kosten',
    'Showroom-Drehteller mit weichem Schatten',
    'Schalter „2D“ für die klassische Zeichnung, falls ein Gerät kein 3D kann'
  ]},
  {v:'0.6.1', d:'21.12.2026', t:'App-Symbole für alle Geräte', items:[
    'Neues App-Symbol (goldenes Zahnrad mit Auto)',
    'iOS/iPadOS: Home-Bildschirm-Symbole 180, 167, 152 und 120 px, Vollbild als Web-App',
    'Android: Symbole 192/512 px und „maskable“ Symbole mit Sicherheitszone',
    'Windows: favicon.ico und Startmenü-Kacheln (klein, mittel, groß, breit)',
    'macOS: Symbol im macOS-Stil (1024 px) und Symbol für angeheftete Safari-Tabs'
  ]},
  {v:'0.6.0', d:'21.12.2026', t:'Echte Proportionen, SUVs, Karosserie formen', items:[
    'Alle 107 Designs mit Länge und Höhe nach echten Bestsellern und Ikonen ihrer Zeit (Maßstab 90 Pixel je Meter)',
    'Neue Karosserien: Kompakt-SUV (ab 1994), Sport-SUV (ab 1999) und Coupé-SUV (ab 2008)',
    'SUVs mit Bodenfreiheit, schwarzer Beplankung, Kotflügelverbreiterung und großen Felgen (bis 21 Zoll)',
    'Karosserie formen wie in Automation: Länge, Höhe, Dachlinie, Motorhaube und Bodenfreiheit mit Reglern – wirkt auf Luftwiderstand, Gewicht, Nutzwert, Fahrverhalten und Gelände'
  ]},
  {v:'0.5.0', d:'21.12.2026', t:'Design-Generationen je Jahrzehnt', items:[
    '95 Design-Generationen für alle 15 Karosserien, freigeschaltet nach Jahr (1950 bis 2023)',
    'Typische Merkmale je Epoche: 50er Ponton mit Weißwandreifen, Zweifarbenlack und Radverkleidung, 60er Heckflossen, 70er kantig mit Chrom und Vinyldach, 80er Keilform mit schwarzen Stoßstangen und Klappscheinwerfern, 90er rund, 2000er hohe Gürtellinie, 2010er LED und Coupé-Linie, 2020er Lichtband und Aero-Felgen',
    'Neues Design = höhere Attraktivität; ältere Designs sind günstiger in der Ausstattung',
    'Epochentypische Felgen (Chromkappe, Stahl, Turbine, Aero) und Felgengröße werden automatisch vorgeschlagen',
    'Weißwandreifen und Chrom im Erscheinungsbild für klassische Epochen'
  ]},
  {v:'0.4.0', d:'21.12.2026', t:'Istanbul, Fabriken weltweit, Fahrzeugauswahl', items:[
    'Neuer Hauptsitz Istanbul (Türkei) – Europa und Naher Osten ohne Erschließungskosten',
    'Fabriken weltweit bauen (u. a. Istanbul, Mexiko-Stadt, Detroit, Wolfsburg, Shanghai): mehr Kapazität, günstiger produzieren, kein Transport/Zoll in ihren Regionen',
    'Ohne eigenes Werk oder Hauptsitz in einer Region kosten Transport und Zoll 8 % vom Preis',
    'Fahrzeugauswahl als Galerie: alle Karosserien als Bild zum Antippen, gesperrte mit Jahr',
    'Neue Karosserien: Cabrio und Lange Limousine'
  ]},
  {v:'0.3.0', d:'21.12.2026', t:'Echte Flaggen, neue Logowahl, mehr Automation', items:[
    'Echte Landesflaggen für alle Hauptsitze (Deutschland, Italien, Mexiko, Brasilien, USA, Japan, Russland, VAE, Südafrika, Australien)',
    'Logowahl neu: großes Logo, alle Symbole und Formen zum Antippen, Farbregler mit Regenbogen',
    'Qualitätsregler (−15 bis +15) in jedem Motor- und Autobereich wie in Automation',
    'Motorbau in Automation-Reitern: Motorfamilie, Unterbau, Zylinderkopf, Kraftstoff, Aufladung, Auspuff, Prüfstand',
    'Belastungsgrenzen für Kolben, Pleuel, Kurbelwelle und Ventiltrieb, neuer Wert Laufruhe',
    'Prüfstand mit großer Leistungskurve, Abschluss mit Testwerten und Zielgruppen-Eignung',
    'Alle Bauschritte als wischbare Leiste, Karosseriename über dem Auto'
  ]},
  {v:'0.2.0', d:'19.12.2026', t:'Geräteanpassung', items:[
    'Eigene Layouts für Handy hochkant, Handy quer, Fold zu/auf, iPad hoch/quer und Laptop',
    'Handy hochkant: Fortfahren-Knopf unten fest, Werte als kompaktes Raster, Kopfzeile zweizeilig',
    'Handy quer: kompakte Kopfzeile, Karten und Regler, alles auf einen Blick',
    'Weltkarte: wischbar, startet bei Ihrer Region, dazu Regionen-Leiste zum Antippen',
    'Preis-Schieberegler auf dem Handy waagerecht, Meldungen unten rechts, iPhone-Ränder (Notch) beachtet'
  ]},
  {v:'0.1.0', d:'19.12.2026', t:'Erste spielbare Version', items:[
    'Firmengründung: Name, Logo (Symbol + Form + Farben), Hauptsitz, globales Ziel, Beruf',
    'Autobau Schritt für Schritt: Karosserie, Klassifizierung, Sicherheit, Motor, Getriebe, Fahrwerk, Reifen, Aussehen, Innenraum, Aerodynamik',
    'Motorbau wie in Automation: Bohrung, Hub, Nockenwelle, Ventile, Gemischaufbereitung, Turbo, Auspuff, Leistungs-/Drehmomentkurve, Probelauf mit Gaspedal und Motorklang',
    'Verkaufsregionen auf der Weltkarte mit Abgasnormen, Preis-Schieberegler, Produktion mit Auflage',
    'Büro mit laufender Zeit, Verkäufen, Forschung, Marketing, Fabrik, Motorsport, Finanzen und Zielen',
    'Speichern im Browser, installierbar (GitHub Pages)'
  ]}
];
const MONTHS = ['Jan.','Feb.','März','Apr.','Mai','Juni','Juli','Aug.','Sep.','Okt.','Nov.','Dez.'];
const START_YEAR = 1970;
const INF = y => Math.pow(1.04, y - START_YEAR);           // Teuerung

/* ---------- Gründung ---------- */
const HQS = [
  {id:'ber', city:'Berlin', reg:'eu', area:'Europa', d:'Bauqualität. Zuverlässigkeit +8 %', e:{rel:.08}, fl:'de'},
  {id:'rom', city:'Rom', reg:'eu', area:'Europa', d:'Design-Schule. Attraktivität +10 %', e:{att:.10}, fl:'it', v:1},
  {id:'mex', city:'Mexiko-Stadt', reg:'lat', area:'Mittelamerika', d:'Billige Arbeitskräfte. Produktionskosten für Autos −10 %', e:{unit:-.10}, fl:'mx', v:1},
  {id:'bra', city:'Brasília', reg:'lat', area:'Lateinamerika', d:'Billige Arbeitskräfte. Motorproduktionskosten −8 %', e:{eng:-.08}, fl:'br'},
  {id:'was', city:'Washington', reg:'na', area:'Nordamerika', d:'Liebhaber großer Wagen. Produktionskosten Geländewagen, SUVs & Pickups −30 %', e:{big:-.30}, fl:'us'},
  {id:'tok', city:'Tokio', reg:'as', area:'Asien', d:'Elektronik-Know-how. Forschungspunkte +20 %', e:{rp:.20}, fl:'jp'},
  {id:'mos', city:'Moskau', reg:'vu', area:'Volksunion', d:'Robuste Technik. Geländetauglichkeit +10 %', e:{off:.10}, fl:'ru'},
  {id:'dub', city:'Dubai', reg:'me', area:'Naher Osten', d:'Ölreichtum. Prestige +10 %', e:{pres:.10}, fl:'ae'},
  {id:'cpt', city:'Kapstadt', reg:'af', area:'Afrika', d:'Günstiges Bauland. Fabrikausbau −20 %', e:{fac:-.20}, fl:'za'},
  {id:'ist', city:'Istanbul', reg:'eu', reg2:'me', area:'Europa / Asien', d:'Brücke zweier Kontinente. Europa und Naher Osten ohne Erschließungskosten, Produktionskosten −5 %', e:{unit:-.05}, fl:'tr'},
  {id:'syd', city:'Sydney', reg:'au', area:'Australien', d:'Lange Straßen, viel Fernsehen. Werbekosten −10 %', e:{mkt:-.10}, fl:'au'}
];
const GOALS = [
  {id:'fans', n:'Weltweite Anerkennung', d:'Über 1 Mio. Fans gewinnen', ic:'globe'},
  {id:'hist', n:'Beitrag zur Geschichte', d:'Über 200 Automodelle erstellen', ic:'scroll'},
  {id:'rich', n:'Reichtum', d:'1 Milliarde Budget verdienen', ic:'bag'},
  {id:'race', n:'Führung im Motorsport', d:'Eine Motorsport-Meisterschaft gewinnen', ic:'wheel'}
];
const JOBS = [
  {id:'mkt', n:'Ich bin ein Marketer', d:'Marketingkampagnenkosten um 10 % reduziert', ic:'horn'},
  {id:'pub', n:'Ich bin eine öffentliche Person', d:'Fügt 2,5 % Fans aus Autoverkäufen hinzu', ic:'phone'},
  {id:'biz', n:'Ich bin ein Unternehmer', d:'Ihr Startkapital wird um 20 % erhöht', ic:'case'},
  {id:'inv', n:'Ich bin ein Innovator', d:'Sie erhalten zu Beginn 50 Forschungspunkte', ic:'bulb'}
];
const FIRM_NAMES = ['Hensford','Valtera','Nordwerk','Brandauer','Corvane','Sturmfeld','Aurelis','Kessling','Mariott','Falkner','Delveaux','Ostrava','Lindqvist','Ravenna'];
const CAR_NAMES = ['Cresta','Aurora','Kestrel','Valiant','Brisa','Orion','Taurin','Meridian','Corsa','Lugano','Nimbus','Falke','Sirocco','Atlas','Vento','Pampa','Strada','Monza','Sierra','Kodiak','Arktis','Comet','Riviera','Bora','Zenit','Fjord','Lynx','Polaris','Tundra','Vega'];

/* ---------- Fabriken (Produktionsstandorte) ----------
   Ein Werk bringt +1 Fertigungsband, spart Transport/Zoll (8 %) in seinen Regionen
   und das günstigste Werk senkt die Stückkosten. */
const PLANTS = [
  {id:'ist', city:'Istanbul', fl:'tr', regs:['eu', 'me'], cost:22, unit:-.10, d:'Günstige Fachkräfte zwischen Europa und Nahost.'},
  {id:'mex', city:'Mexiko-Stadt', fl:'mx', regs:['na', 'lat'], cost:20, unit:-.12, d:'Nah am US-Markt, niedrige Löhne.'},
  {id:'sao', city:'São Paulo', fl:'br', regs:['lat'], cost:16, unit:-.10, d:'Größter Automarkt Südamerikas.'},
  {id:'det', city:'Detroit', fl:'us', regs:['na'], cost:30, unit:0, d:'Die Autostadt – mitten im größten Markt.'},
  {id:'wob', city:'Wolfsburg', fl:'de', regs:['eu'], cost:32, unit:.02, d:'Top-Qualität, aber teure Löhne. Zuverlässigkeit +3 %.', rel:3},
  {id:'tur', city:'Turin', fl:'it', regs:['eu'], cost:26, unit:-.02, d:'Traditioneller Autostandort in Italien.'},
  {id:'nag', city:'Nagoya', fl:'jp', regs:['as'], cost:30, unit:-.02, d:'Präzise Fertigung, Zugang zu Asien. Zuverlässigkeit +2 %.', rel:2, y:1970},
  {id:'sha', city:'Shanghai', fl:'cn', regs:['as'], cost:24, unit:-.16, d:'Riesige Kapazität, sehr günstig.', y:1985},
  {id:'tog', city:'Togliatti', fl:'ru', regs:['vu'], cost:18, unit:-.08, d:'Großwerk für die Volksunion.'},
  {id:'dur', city:'Durban', fl:'za', regs:['af'], cost:15, unit:-.08, d:'Hafenstadt mit Zugang zu ganz Afrika.'},
  {id:'mel', city:'Melbourne', fl:'au', regs:['au'], cost:18, unit:.01, d:'Kurze Wege zum australischen Markt.'},
  {id:'dxb', city:'Dubai', fl:'ae', regs:['me'], cost:20, unit:-.03, d:'Steuerfreie Zone am Golf.', y:1975}
];

/* ---------- Karosserien ----------
   cap = max. Motorvolumen (L), w = Grundgewicht, s = Grundsicherheit, cd/a = Luftwiderstand/Stirnfläche,
   cl = Bodenfreiheit (0–1), u = Nutzwert, seats = mögliche Sitzzahlen, big = zählt als großer Wagen
   shape = Werte für die Zeichnung */
const BODIES = [
  {id:'limo', n:'Limousine', y:1950, cap:6, w:820, s:.06, cd:.46, a:2.0, cl:.30, u:.55, seats:[2,4,5], tool:145,
    shape:{L:.92,H:.62,hood:.27,trunk:.20,belt:.47,nose:.42,tail:.45,rf:.11,rr:.11,cl:.08}},
  {id:'kombi', n:'Kombi', y:1955, cap:6, w:880, s:.07, cd:.47, a:2.05, cl:.32, u:.85, seats:[4,5,7], tool:160,
    shape:{L:.93,H:.64,hood:.25,trunk:.02,belt:.47,nose:.42,tail:.47,rf:.11,rr:.03,cl:.08}},
  {id:'coupe', n:'Coupé', y:1953, cap:6, w:780, s:.06, cd:.41, a:1.9, cl:.26, u:.40, seats:[2,4], sp:.35, tool:150,
    shape:{L:.88,H:.55,hood:.31,trunk:.17,belt:.44,nose:.38,tail:.42,rf:.15,rr:.20,cl:.07}},
  {id:'klein', n:'Kleinwagen', y:1955, cap:2.4, w:560, s:.04, cd:.44, a:1.8, cl:.28, u:.45, seats:[2,4], tool:110,
    shape:{L:.68,H:.62,hood:.18,trunk:.10,belt:.47,nose:.40,tail:.46,rf:.12,rr:.10,cl:.08}},
  {id:'roadster', n:'Roadster', y:1955, cap:5, w:700, s:.04, cd:.43, a:1.8, cl:.24, u:.25, seats:[2], sp:.55, open:1, tool:150,
    shape:{L:.80,H:.44,hood:.34,trunk:.17,belt:.40,nose:.35,tail:.40,rf:.12,rr:.08,cl:.07}},
  {id:'cabrio', n:'Cabrio', y:1955, cap:5, w:800, s:.05, cd:.44, a:1.9, cl:.26, u:.40, seats:[2,4], sp:.3, open:1, tool:160,
    shape:{L:.88,H:.46,hood:.30,trunk:.22,belt:.42,nose:.38,tail:.42,rf:.12,rr:.08,cl:.07}},
  {id:'stretch', n:'Lange Limousine', y:1960, cap:7, w:1050, s:.08, cd:.45, a:2.15, cl:.28, u:.55, seats:[4,5], lux:1, tool:240,
    shape:{L:1.0,H:.6,hood:.27,trunk:.17,belt:.47,nose:.42,tail:.45,rf:.11,rr:.10,cl:.08}},
  {id:'gelaende', n:'Geländewagen', y:1950, cap:6, w:1150, s:.07, cd:.56, a:2.6, cl:.90, u:.75, seats:[2,4,5,7], big:1, tool:170,
    shape:{L:.82,H:.78,hood:.24,trunk:.03,belt:.52,nose:.52,tail:.55,rf:.06,rr:.01,cl:.17}},
  {id:'pickup', n:'Pickup', y:1950, cap:7, w:1100, s:.06, cd:.52, a:2.5, cl:.70, u:1.0, seats:[2,3,5], big:1, bed:1, tool:155,
    shape:{L:.97,H:.70,hood:.27,trunk:.38,belt:.50,nose:.50,tail:.50,rf:.08,rr:.02,cl:.14}},
  {id:'transporter', n:'Kleinbus', y:1955, cap:3, w:1000, s:.05, cd:.50, a:2.8, cl:.35, u:1.0, seats:[5,7,9], tool:150,
    shape:{L:.86,H:.86,hood:.04,trunk:.01,belt:.50,nose:.50,tail:.55,rf:.08,rr:.01,cl:.09}},
  {id:'fliess', n:'Fließheck', y:1974, cap:3, w:700, s:.07, cd:.40, a:1.95, cl:.28, u:.65, seats:[4,5], tool:130,
    shape:{L:.76,H:.62,hood:.21,trunk:.03,belt:.47,nose:.38,tail:.47,rf:.14,rr:.14,cl:.08}},
  {id:'sport', n:'Sportwagen', y:1975, cap:7, w:820, s:.07, cd:.34, a:1.75, cl:.18, u:.20, seats:[2], sp:.85, tool:210,
    shape:{L:.86,H:.46,hood:.33,trunk:.13,belt:.36,nose:.26,tail:.40,rf:.21,rr:.25,cl:.05}},
  {id:'van', n:'Van', y:1984, cap:4, w:1080, s:.09, cd:.36, a:2.6, cl:.33, u:1.0, seats:[5,7], tool:170,
    shape:{L:.88,H:.76,hood:.12,trunk:.02,belt:.47,nose:.40,tail:.52,rf:.27,rr:.05,cl:.08}},
  {id:'suv', n:'SUV', y:1995, cap:6, w:1250, s:.12, cd:.40, a:2.55, cl:.70, u:.85, seats:[5,7], big:1, tool:190,
    shape:{L:.90,H:.72,hood:.25,trunk:.02,belt:.57,nose:.47,tail:.53,rf:.15,rr:.07,cl:.21}},
  {id:'ksuv', n:'Kompakt-SUV', y:1994, cap:3, w:1080, s:.10, cd:.40, a:2.35, cl:.60, u:.80, seats:[5], tool:170,
    shape:{L:.78,H:.70,hood:.22,trunk:.02,belt:.57,nose:.47,tail:.53,rf:.15,rr:.07,cl:.21}},
  {id:'ssuv', n:'Sport-SUV', y:1999, cap:7, w:1480, s:.14, cd:.38, a:2.6, cl:.62, u:.75, seats:[5,7], sp:.5, lux:1, big:1, tool:260,
    shape:{L:.86,H:.70,hood:.27,trunk:.02,belt:.57,nose:.48,tail:.55,rf:.15,rr:.10,cl:.21}},
  {id:'csuv', n:'Coupé-SUV', y:2008, cap:7, w:1500, s:.14, cd:.37, a:2.55, cl:.60, u:.62, seats:[4,5], sp:.55, lux:1, big:1, tool:280,
    shape:{L:.88,H:.67,hood:.27,trunk:.08,belt:.57,nose:.48,tail:.52,rf:.16,rr:.24,cl:.21}},
  {id:'cross', n:'Crossover', y:2008, cap:4, w:1050, s:.13, cd:.35, a:2.3, cl:.55, u:.75, seats:[5], tool:180,
    shape:{L:.82,H:.66,hood:.23,trunk:.03,belt:.57,nose:.43,tail:.50,rf:.16,rr:.12,cl:.21}}
];


/* ---------- Design-Generationen je Karosserie ----------
   [Jahr, Name, Epoche, Form-Abweichungen, Merkmale]
   Epochen: p50 Ponton · f60 Heckflosse · b70 Kantig/Chrom · w80 Keil · r90 Rund · h00 Hohe Linie · s10 Scharf/LED · e20 E-Ära */
const ERAS = {
  p50:{n:'50er', rad:28, arc:10, lights:'round', bump:'chrome', strip:'chrome', ww:1, rimStyle:6, rimSize:15, cd:1.08, saf:0, wmul:1.06, glass:7},
  f60:{n:'60er', rad:12, arc:3, lights:'dual', bump:'chrome', strip:'chrome', ww:1, rimStyle:6, rimSize:15, cd:1.04, saf:.005, wmul:1.05, glass:5},
  b70:{n:'70er', rad:6, arc:2, lights:'rect', bump:'chrome', strip:'chrome', ww:0, rimStyle:0, rimSize:14, cd:1.0, saf:.01, wmul:1.0, glass:3},
  w80:{n:'80er', rad:5, arc:1, lights:'wide', bump:'black', strip:'rubber', ww:0, rimStyle:4, rimSize:14, cd:.9, saf:.03, wmul:.96, glass:3},
  r90:{n:'90er', rad:24, arc:8, lights:'oval', bump:'body', strip:'', ww:0, rimStyle:2, rimSize:15, cd:.8, saf:.06, wmul:1.0, glass:8},
  h00:{n:'2000er', rad:18, arc:6, lights:'swept', bump:'body', strip:'cline', ww:0, rimStyle:3, rimSize:17, cd:.76, saf:.09, wmul:1.08, glass:7},
  s10:{n:'2010er', rad:12, arc:5, lights:'led', bump:'body', strip:'cline', ww:0, rimStyle:5, rimSize:18, cd:.72, saf:.12, wmul:1.1, glass:6},
  e20:{n:'2020er', rad:22, arc:7, lights:'bar', bump:'body', strip:'', ww:0, rimStyle:7, rimSize:19, cd:.64, saf:.15, wmul:1.12, glass:9}
};
const BODY_GENS = {
  limo:[
    [1950, 'Ponton', 'p50', {H:.70, L:.88, trunk:.19, tail:.40, nose:.46, rf:.10, rr:.13, belt:.50}, {skirt:1, tone2:1, dim:[4.48, 1.56]}],
    [1959, 'Heckflosse', 'f60', {H:.58, L:.97, hood:.28, trunk:.22, tail:.47, nose:.42, rf:.07, rr:.10}, {fin:16, dim:[4.88, 1.5]}],
    [1968, 'Kantig mit Chrom', 'b70', {H:.58, L:.95, hood:.29, trunk:.21, tail:.46, nose:.44, rf:.11, rr:.09}, {dim:[4.68, 1.44]}],
    [1979, 'Keilform', 'w80', {H:.57, hood:.26, trunk:.19, nose:.36, tail:.50, beltF:.44, beltR:.50, rf:.14, rr:.12}, {dim:[4.79, 1.42]}],
    [1990, 'Aero-Rund', 'r90', {H:.58, hood:.25, trunk:.17, nose:.35, tail:.49, beltF:.45, beltR:.50, rf:.17, rr:.15}, {dim:[4.8, 1.43]}],
    [2001, 'Hohe Gürtellinie', 'h00', {H:.60, L:.94, hood:.25, trunk:.15, nose:.37, tail:.53, beltF:.50, beltR:.55, rf:.18, rr:.18}, {dim:[4.84, 1.47]}],
    [2011, 'Coupé-Linie', 's10', {H:.58, L:.95, hood:.26, trunk:.13, nose:.35, tail:.52, beltF:.50, beltR:.55, rf:.19, rr:.24}, {dim:[4.94, 1.42]}],
    [2020, 'E-Ära', 'e20', {H:.58, L:.95, hood:.22, trunk:.12, nose:.33, tail:.51, beltF:.48, beltR:.53, rf:.21, rr:.26}, {dim:[4.69, 1.44]}]],
  kombi:[
    [1955, 'Ponton-Kombi', 'p50', {H:.70, L:.88, nose:.46, tail:.52, belt:.50, rf:.10}, {tone2:1, dim:[4.38, 1.52]}],
    [1962, 'Flossen-Kombi', 'f60', {H:.60, L:.96, hood:.28, rf:.07, rr:.02}, {fin:8, dim:[4.7, 1.47]}],
    [1970, 'Kastenkombi', 'b70', {H:.60, L:.94, hood:.28, rr:.01}, {dim:[4.64, 1.46]}],
    [1981, 'Keil-Kombi', 'w80', {H:.59, nose:.36, beltF:.44, beltR:.50, rf:.14, rr:.03}, {dim:[4.5, 1.4]}],
    [1993, 'Rund-Kombi', 'r90', {H:.60, nose:.35, beltF:.45, beltR:.50, rf:.17, rr:.05}, {dim:[4.71, 1.43]}],
    [2004, 'Sport-Kombi', 'h00', {H:.60, nose:.37, beltF:.50, beltR:.55, rf:.18, rr:.08, tail:.55}, {dim:[4.93, 1.46]}],
    [2014, 'Shooting Brake', 's10', {H:.57, nose:.35, beltF:.50, beltR:.55, rf:.19, rr:.12, tail:.55}, {dim:[4.77, 1.51]}],
    [2021, 'E-Kombi', 'e20', {H:.58, nose:.33, beltF:.48, beltR:.53, rf:.21, rr:.12, tail:.54}, {dim:[4.79, 1.5]}]],
  coupe:[
    [1953, 'Ponton-Fastback', 'p50', {H:.64, trunk:.08, rr:.30, tail:.36, nose:.44, rf:.11}, {tone2:1, skirt:1, dim:[4.6, 1.45]}],
    [1961, 'Hardtop', 'f60', {H:.53, L:.92, trunk:.20, rr:.13, rf:.08, tail:.45}, {fin:10, nopillar:1, dim:[4.9, 1.4]}],
    [1969, 'Muscle-Fastback', 'b70', {H:.52, L:.92, hood:.36, trunk:.10, rr:.26, rf:.11, nose:.42, tail:.46}, {dim:[4.75, 1.31]}],
    [1979, 'Keil-Coupé', 'w80', {H:.50, hood:.32, nose:.30, tail:.48, beltF:.40, beltR:.48, rf:.18, rr:.22}, {popup:1, dim:[4.4, 1.32]}],
    [1991, 'Rund-Coupé', 'r90', {H:.51, nose:.31, tail:.46, beltF:.42, beltR:.47, rf:.20, rr:.24}, {dim:[4.44, 1.29]}],
    [2003, 'Gran Turismo', 'h00', {H:.52, hood:.33, nose:.33, tail:.49, beltF:.46, beltR:.52, rf:.20, rr:.26}, {dim:[4.82, 1.37]}],
    [2014, 'Scharf-Coupé', 's10', {H:.50, hood:.33, nose:.31, tail:.48, beltF:.46, beltR:.52, rf:.21, rr:.28}, {dim:[4.78, 1.38]}],
    [2022, 'E-Coupé', 'e20', {H:.50, hood:.28, nose:.30, tail:.47, beltF:.45, beltR:.50, rf:.23, rr:.30}, {dim:[4.78, 1.38]}]],
  klein:[
    [1955, 'Kugelwagen', 'p50', {H:.66, L:.62, hood:.20, trunk:.16, rf:.10, rr:.22, tail:.34, nose:.40}, {arc:26, dim:[4.08, 1.5]}],
    [1962, 'Kastenzwerg', 'f60', {H:.64, L:.58, hood:.13, trunk:.06, rf:.07, rr:.04, nose:.45, tail:.48}, {rad:9, dim:[3.05, 1.35]}],
    [1975, 'Kompakt-Schrägheck', 'b70', {H:.63, L:.66, hood:.18, trunk:.02, rf:.12, rr:.10, nose:.42, tail:.50}, {dim:[3.7, 1.41]}],
    [1985, 'Keil-Kleinwagen', 'w80', {H:.62, L:.66, hood:.17, trunk:.02, rf:.14, rr:.08, nose:.36, tail:.52, beltF:.44, beltR:.50}, {dim:[3.64, 1.43]}],
    [1996, 'Rundling', 'r90', {H:.64, L:.66, hood:.17, trunk:.02, rf:.17, rr:.10, nose:.35, tail:.50}, {dim:[3.73, 1.42]}],
    [2006, 'Hochdach-Kleinwagen', 'h00', {H:.70, L:.68, hood:.16, trunk:.02, rf:.20, rr:.08, nose:.38, tail:.55, beltF:.50, beltR:.54}, {dim:[3.9, 1.53]}],
    [2017, 'City-Flitzer', 's10', {H:.66, L:.68, hood:.16, trunk:.02, rf:.20, rr:.12, nose:.36, tail:.55, beltF:.50, beltR:.56}, {dim:[4.05, 1.46]}],
    [2022, 'E-Kleinwagen', 'e20', {H:.66, L:.66, hood:.13, trunk:.02, rf:.22, rr:.10, nose:.34, tail:.54}, {dim:[3.92, 1.5]}]],
  roadster:[
    [1955, 'Klassik-Roadster', 'p50', {H:.46, hood:.38, trunk:.16, nose:.40, tail:.36}, {wire:1, dim:[3.96, 1.27]}],
    [1964, 'Langer Bug', 'f60', {H:.42, hood:.42, trunk:.15, nose:.34, tail:.40}, {wire:1, dim:[4.45, 1.22]}],
    [1975, 'Keil-Spider', 'b70', {H:.40, hood:.36, nose:.30, tail:.42, beltF:.36, beltR:.42}, {popup:1, rad:4, dim:[4.17, 1.27]}],
    [1989, 'Leichtbau-Roadster', 'r90', {H:.42, hood:.33, nose:.30, tail:.42}, {popup:1, dim:[3.97, 1.23]}],
    [1999, 'Retro-Roadster', 'h00', {H:.43, hood:.35, nose:.33, tail:.44}, {dim:[4.05, 1.29]}],
    [2009, 'Scharf-Roadster', 's10', {H:.42, hood:.35, nose:.31, tail:.44}, {dim:[4.13, 1.3]}],
    [2019, 'E-Roadster', 'e20', {H:.41, hood:.30, nose:.29, tail:.43}, {dim:[3.92, 1.23]}]],
  cabrio:[
    [1955, 'Ponton-Cabrio', 'p50', {H:.50, nose:.45, tail:.40}, {top:1, skirt:1, dim:[4.72, 1.52]}],
    [1965, 'Flossen-Cabrio', 'f60', {H:.46, L:.92, nose:.42, tail:.45}, {top:1, fin:8, dim:[4.61, 1.31]}],
    [1977, 'Kastenform-Cabrio', 'b70', {H:.46, nose:.43, tail:.45}, {top:1, dim:[3.8, 1.4]}],
    [1987, 'Keil-Cabrio', 'w80', {H:.45, nose:.35, tail:.48, beltF:.40, beltR:.47}, {top:1, dim:[4.33, 1.37]}],
    [1996, 'Rund-Cabrio', 'r90', {H:.46, nose:.34, tail:.47}, {top:1, dim:[4.57, 1.39]}],
    [2006, 'Klappdach-Cabrio', 'h00', {H:.47, nose:.36, tail:.50, beltF:.44, beltR:.50}, {top:1, dim:[4.4, 1.44]}],
    [2016, 'Scharf-Cabrio', 's10', {H:.46, nose:.34, tail:.49}, {top:1, dim:[4.64, 1.38]}]],
  stretch:[
    [1960, 'Staatskarosse', 'f60', {H:.60, hood:.28, trunk:.20, rf:.07, rr:.09, tail:.46}, {fin:14, six:1, dim:[5.54, 1.5]}],
    [1970, 'Vinyldach-Luxus', 'b70', {H:.58, hood:.30, trunk:.20, rf:.10, rr:.08}, {vinyl:1, six:1, dim:[5.86, 1.4]}],
    [1982, 'Keil-Luxus', 'w80', {H:.57, nose:.38, tail:.50, beltF:.45, beltR:.50, rf:.13, rr:.11}, {six:1, dim:[5.16, 1.44]}],
    [1994, 'Rund-Luxus', 'r90', {H:.58, nose:.37, tail:.49, rf:.16, rr:.14}, {six:1, dim:[5.12, 1.43]}],
    [2005, 'Repräsentation', 'h00', {H:.60, nose:.38, tail:.53, beltF:.50, beltR:.54, rf:.17, rr:.16}, {six:1, dim:[5.73, 1.57]}],
    [2018, 'Langversion LED', 's10', {H:.59, nose:.36, tail:.52, beltF:.50, beltR:.54, rf:.19, rr:.20}, {six:1, dim:[5.45, 1.5]}]],
  gelaende:[
    [1950, 'Kübel-Geländewagen', 'p50', {L:.70, H:.70, hood:.28, trunk:.02, rf:.03, rr:.0, nose:.55, tail:.55, belt:.55}, {rad:4, arc:0, spare:1, canvas:1, dim:[3.36, 1.77]}],
    [1965, 'Kasten-Geländewagen', 'f60', {L:.80, H:.78, hood:.27, rf:.04, nose:.55, tail:.56}, {rad:5, arc:1, spare:1, dim:[3.84, 1.95]}],
    [1979, 'Kastenform', 'b70', {L:.80, H:.80, hood:.24, rf:.04, nose:.56, tail:.58}, {rad:4, spare:1, flare:1, dim:[4.11, 1.93]}],
    [1990, 'Komfort-Gelände', 'r90', {L:.84, H:.76, hood:.24, rf:.08, nose:.52, tail:.56}, {rad:12, flare:1, spare:1, dim:[4.82, 1.86]}],
    [2002, 'Luxus-Gelände', 'h00', {L:.86, H:.76, hood:.25, rf:.12, nose:.52, tail:.58}, {dim:[4.95, 1.86]}],
    [2015, 'Moderner Offroader', 's10', {L:.86, H:.76, hood:.25, rf:.10, nose:.54, tail:.58}, {flare:1, dim:[4.76, 1.97]}]],
  pickup:[
    [1950, 'Rundhauber', 'p50', {H:.72, hood:.30, nose:.52, rf:.06}, {arc:10, dim:[4.88, 1.88]}],
    [1961, 'Flachhauber', 'f60', {H:.68, hood:.29}, {dim:[5.0, 1.83]}],
    [1973, 'Kastenform-Pickup', 'b70', {H:.70, hood:.28}, {rad:5, dim:[5.2, 1.76]}],
    [1987, 'Aero-Pickup', 'w80', {H:.70, hood:.27, nose:.46, rf:.10}, {dim:[5.3, 1.82]}],
    [1997, 'Big-Rig-Nase', 'r90', {H:.74, hood:.28, nose:.58, rf:.10}, {rad:14, dim:[5.35, 1.86]}],
    [2009, 'Kraftpaket', 'h00', {H:.76, hood:.28, nose:.62, rf:.11, beltF:.56, beltR:.56}, {rad:12, dim:[5.6, 1.95]}],
    [2020, 'E-Pickup', 'e20', {H:.72, hood:.24, nose:.52, rf:.16}, {dim:[5.91, 1.99]}]],
  transporter:[
    [1955, 'Bulli', 'p50', {L:.80, H:.86, hood:.03, nose:.60, tail:.60, rf:.05, rr:.03}, {tone2:1, arc:12, win:4, dim:[4.28, 1.94]}],
    [1967, 'Panorama-Bus', 'f60', {L:.84, H:.84, hood:.03, nose:.55, rf:.06}, {win:4, tone2:1, dim:[4.42, 1.95]}],
    [1979, 'Kastenbus', 'b70', {L:.86, H:.86, hood:.04, rf:.06}, {rad:6, win:4, dim:[4.57, 1.95]}],
    [1990, 'Kurzhauber-Bus', 'r90', {L:.88, H:.84, hood:.10, rf:.14, nose:.45}, {win:4, dim:[4.79, 1.94]}],
    [2003, 'Großraum-Bus', 'h00', {L:.90, H:.84, hood:.14, rf:.16, nose:.45}, {win:4, dim:[4.89, 1.97]}],
    [2015, 'Moderner Bus', 's10', {L:.90, H:.84, hood:.14, rf:.18, nose:.44}, {win:4, dim:[4.9, 1.97]}],
    [2022, 'E-Bus', 'e20', {L:.88, H:.84, hood:.10, rf:.20, nose:.42}, {win:4, tone2:1, dim:[4.71, 1.94]}]],
  fliess:[
    [1974, 'Kompakt-Kante', 'b70', {rf:.12, rr:.12}, {dim:[3.7, 1.41]}],
    [1983, 'Keil-Golfklasse', 'w80', {nose:.36, tail:.50, beltF:.44, beltR:.50, rf:.14, rr:.12}, {dim:[3.99, 1.41]}],
    [1991, 'Rund-Kompakt', 'r90', {nose:.35, rf:.17, rr:.12}, {dim:[4.02, 1.42]}],
    [2001, 'Hoher Kompakter', 'h00', {H:.65, nose:.37, tail:.52, beltF:.50, beltR:.54, rf:.19, rr:.12}, {dim:[4.15, 1.48]}],
    [2012, 'Sportlicher Kompakter', 's10', {nose:.35, tail:.52, beltF:.50, beltR:.55, rf:.20, rr:.15}, {dim:[4.26, 1.45]}],
    [2020, 'E-Kompakt', 'e20', {nose:.33, tail:.52, rf:.22, rr:.16}, {dim:[4.26, 1.55]}]],
  sport:[
    [1975, 'Keil-Flunder', 'w80', {H:.47, hood:.26, trunk:.20, nose:.20, tail:.42, beltF:.30, beltR:.42, rf:.26, rr:.20}, {popup:1, dim:[4.14, 1.07]}],
    [1984, 'Breitbau', 'w80', {H:.48, hood:.28, nose:.24, tail:.44, rf:.24}, {popup:1, flare:1, wing:1, dim:[4.49, 1.13]}],
    [1993, 'Rund-Supersportler', 'r90', {H:.48, hood:.27, nose:.24, tail:.44, rf:.25, rr:.24}, {dim:[4.29, 1.14]}],
    [2003, 'Supersportler', 'h00', {H:.48, hood:.28, nose:.25, tail:.46, rf:.25, rr:.26}, {dim:[4.61, 1.17]}],
    [2013, 'Hypercar', 's10', {H:.47, hood:.27, nose:.22, tail:.46, rf:.26, rr:.28}, {wing:1, dim:[4.7, 1.12]}],
    [2021, 'E-Hypercar', 'e20', {H:.47, hood:.26, nose:.22, tail:.45, rf:.28, rr:.30}, {dim:[4.75, 1.21]}]],
  van:[
    [1984, 'Eiform-Van', 'w80', {H:.74, hood:.12, nose:.40, rf:.27, rr:.04}, {rad:10, dim:[4.25, 1.66]}],
    [1996, 'Rund-Van', 'r90', {H:.76, hood:.12, rf:.28}, {dim:[4.73, 1.74]}],
    [2005, 'Familien-Van', 'h00', {H:.78, hood:.13, rf:.28, beltF:.50, beltR:.52}, {dim:[4.63, 1.73]}],
    [2016, 'Kompakt-Van', 's10', {H:.76, hood:.14, rf:.27}, {dim:[4.53, 1.66]}]],
  suv:[
    [1995, 'Kantiges SUV', 'r90', {H:.74, rf:.12}, {rad:10, spare:1, clad:1, dim:[4.78, 1.78]}],
    [2005, 'Rundes SUV', 'h00', {H:.72, rf:.15}, {clad:1, dim:[4.75, 1.73]}],
    [2014, 'Scharfes SUV', 's10', {H:.70, rf:.17, rr:.10}, {clad:1, dim:[4.8, 1.8]}],
    [2022, 'E-SUV', 'e20', {H:.68, rf:.19, rr:.12}, {clad:1, dim:[4.86, 1.68]}]],
  ksuv:[
    [1994, 'Kompakt-SUV', 'r90', {rf:.13}, {spare:1, rad:14, clad:1, dim:[3.70, 1.66]}],
    [2007, 'Kompakt-SUV II', 'h00', {}, {clad:1, dim:[4.43, 1.68]}],
    [2016, 'Kompakt-SUV III', 's10', {rr:.09}, {clad:1, dim:[4.49, 1.67]}],
    [2021, 'E-Kompakt-SUV', 'e20', {rr:.12}, {clad:1, dim:[4.60, 1.64]}]],
  ssuv:[
    [1999, 'Sport-SUV', 'h00', {}, {clad:1, rim:19, dim:[4.67, 1.71]}],
    [2007, 'Sport-SUV Sportpaket', 'h00', {rr:.12}, {flare:1, clad:1, rim:20, dim:[4.85, 1.76]}],
    [2014, 'Sport-SUV Performance', 's10', {rr:.12}, {flare:1, clad:1, rim:21, dim:[4.88, 1.75]}],
    [2020, 'Sport-SUV Competition', 's10', {rr:.14}, {flare:1, clad:1, rim:21, dim:[4.94, 1.75]}]],
  csuv:[
    [2008, 'Coupé-SUV', 'h00', {}, {clad:1, rim:20, dim:[4.88, 1.69]}],
    [2015, 'Coupé-SUV II', 's10', {}, {clad:1, rim:20, dim:[4.90, 1.73]}],
    [2020, 'Coupé-SUV Performance', 's10', {rr:.26}, {flare:1, clad:1, rim:20, dim:[4.94, 1.69]}],
    [2023, 'E-Coupé-SUV', 'e20', {rr:.27}, {clad:1, rim:20, dim:[4.86, 1.62]}]],
  cross:[
    [2008, 'Crossover', 'h00', {}, {clad:1, dim:[4.32, 1.6]}],
    [2016, 'Coupé-Crossover', 's10', {rr:.18}, {clad:1, dim:[4.49, 1.67]}],
    [2023, 'E-Crossover', 'e20', {rr:.16}, {clad:1, dim:[4.75, 1.62]}]]
};

/* ---------- Fahrzeugklassen (Marktsegmente) ---------- */
const CLASSES = [
  {id:'haus', n:'Haushalt', ic:'tri', w:{price:.28,eco:.18,rel:.18,comfort:.08,safety:.10,util:.13,perf:.05}, ep:5200},
  {id:'mittel', n:'Mittel', ic:'tri2', r:'c_mittel', w:{price:.18,eco:.12,rel:.15,comfort:.15,safety:.12,util:.10,perf:.10,prestige:.08}, ep:7800},
  {id:'offroad', n:'Offroad', ic:'dia', r:'c_off', w:{offroad:.35,rel:.18,util:.17,price:.12,perf:.08,comfort:.05,safety:.05}, ep:8800},
  {id:'praemie', n:'Prämie', ic:'star', r:'c_prem', w:{comfort:.20,prestige:.20,perf:.15,safety:.15,rel:.10,handling:.10,price:.10}, ep:14000},
  {id:'luxus', n:'Luxus', ic:'laurel', r:'c_lux', w:{prestige:.35,comfort:.30,perf:.10,safety:.10,rel:.10,price:.05}, ep:26000},
  {id:'sport', n:'Sport', ic:'bolt', r:'c_sport', w:{perf:.35,handling:.30,prestige:.10,rel:.10,price:.15}, ep:15000},
  {id:'renn', n:'Rennstrecke', ic:'flag', r:'c_renn', w:{perf:.45,handling:.45,rel:.10}, ep:42000}
];
/* Markterwartung je Kennzahl (0–100) steigt jedes Jahr */
const EXPECT = {price:50, eco:[50,.45], rel:[72,.35], comfort:[30,1.0], safety:[20,1.4], util:[50,.1], perf:[38,.75], handling:[30,1.0], offroad:[30,.5], prestige:[25,.7]};

/* ---------- Verkaufsregionen ---------- */
const REGIONS = [
  {id:'na', n:'Nordamerika', x:23, y:37, size:82000, g:.025, mix:{haus:.24,mittel:.30,offroad:.17,praemie:.11,luxus:.07,sport:.09,renn:.02},
    em:[[1975,320],[1994,230],[2004,185],[2012,150],[2020,120]], sky:['#f7b267','#4d7ea8'], land:'#7a8f4a',
    d:'Breite Highways und billiges Benzin. Große Motoren, Pickups und Komfort sind beliebt, Verbrauch zählt wenig.', taste:{perf:1.2,eco:.7,comfort:1.15,util:1.1}},
  {id:'lat', n:'Lateinamerika', x:34, y:79, size:15000, g:.035, mix:{haus:.45,mittel:.22,offroad:.15,praemie:.06,luxus:.03,sport:.07,renn:.02},
    em:[[2010,220],[2020,160]], sky:['#ffd27f','#3aa1a0'], land:'#5f9b3c',
    d:'Schlechte Straßen auf dem Land, enge Städte. Günstige und robuste Autos verkaufen sich am besten.', taste:{price:1.3,rel:1.2,prestige:.7}},
  {id:'eu', n:'Europa', x:50, y:38, size:72000, g:.028, mix:{haus:.33,mittel:.30,offroad:.04,praemie:.13,luxus:.06,sport:.11,renn:.03},
    em:[[1993,220],[2000,180],[2005,160],[2009,140],[2015,120],[2021,95]], sky:['#f2c572','#6aa0c8'], land:'#86a447',
    d:'Kontinent mit Bergen, Autobahnen und historischen Vierteln, der zwischen ruhigen Stadtmodellen und dynamischen Sportwagen balanciert. Umweltfreundlichkeit und technologische Führerschaft sind geschätzt.', taste:{eco:1.2,handling:1.2,safety:1.1}},
  {id:'vu', n:'Volksunion', x:66, y:27, size:21000, g:.015, mix:{haus:.50,mittel:.20,offroad:.18,praemie:.04,luxus:.03,sport:.04,renn:.01},
    em:[[2008,250],[2016,180]], sky:['#dfe7f0','#7d93ab'], land:'#9fb0b0',
    d:'Lange Winter und weite Entfernungen. Gefragt sind einfache, zuverlässige Autos, die man selbst reparieren kann.', taste:{rel:1.3,offroad:1.2,prestige:.6}},
  {id:'me', n:'Naher Osten', x:58, y:50, size:6000, g:.05, mix:{haus:.20,mittel:.20,offroad:.25,praemie:.12,luxus:.15,sport:.07,renn:.01},
    em:[], sky:['#ffcf80','#e6a15a'], land:'#d6b06a',
    d:'Wüste, Hitze und viel Geld. Große Geländewagen und Luxusautos sind Statussymbole, Benzin kostet fast nichts.', taste:{prestige:1.4,eco:.5,offroad:1.2}},
  {id:'af', n:'Afrika', x:52, y:66, size:5000, g:.045, mix:{haus:.45,mittel:.15,offroad:.25,praemie:.05,luxus:.03,sport:.06,renn:.01},
    em:[], sky:['#ffbe6b','#d98b4a'], land:'#b5893f',
    d:'Pisten statt Asphalt. Robuste Geländewagen und billige Kleinwagen haben die besten Chancen.', taste:{rel:1.3,offroad:1.3,price:1.2}},
  {id:'as', n:'Asien', x:69, y:48, size:30000, g:.06, mix:{haus:.40,mittel:.28,offroad:.06,praemie:.10,luxus:.05,sport:.09,renn:.02},
    em:[[2000,220],[2010,160],[2020,120]], sky:['#ffd3b5','#7fb2d6'], land:'#7aa65a',
    d:'Riesige, schnell wachsende Städte. Kompakte, sparsame und technisch moderne Autos sind gefragt.', taste:{eco:1.3,util:1.1,price:1.1}},
  {id:'au', n:'Australien', x:79, y:80, size:6000, g:.025, mix:{haus:.25,mittel:.25,offroad:.20,praemie:.10,luxus:.05,sport:.13,renn:.02},
    em:[[2005,210],[2015,150]], sky:['#ffc36b','#3d8fd1'], land:'#c27a3a',
    d:'Endlose Straßen durchs Outback. Starke Motoren, Pickups und Geländewagen laufen gut.', taste:{perf:1.15,offroad:1.15}}
];

/* ---------- Forschung ---------- */
const TECH = [
  // Klassen
  {id:'c_mittel', cat:'Klassen', n:'Mittelklasse', y:1970, rp:15, d:'Schaltet die Klasse „Mittel“ frei.'},
  {id:'c_off', cat:'Klassen', n:'Offroad-Klasse', y:1970, rp:20, d:'Schaltet die Klasse „Offroad“ frei.'},
  {id:'c_sport', cat:'Klassen', n:'Sportklasse', y:1971, rp:45, d:'Schaltet die Klasse „Sport“ frei.'},
  {id:'c_prem', cat:'Klassen', n:'Premiumklasse', y:1972, rp:60, d:'Schaltet die Klasse „Prämie“ frei.'},
  {id:'c_lux', cat:'Klassen', n:'Luxusklasse', y:1974, rp:100, d:'Schaltet die Klasse „Luxus“ frei.'},
  {id:'c_renn', cat:'Klassen', n:'Rennsport', y:1975, rp:140, d:'Schaltet „Rennstrecke“ und Motorsport-Teilnahme mit Rennwagen frei.'},
  {id:'sales', cat:'Firma', n:'Verkaufsabteilung', y:1970, rp:20, d:'Zeigt den durchschnittlichen Marktpreis beim Festlegen des Preises.'},
  {id:'logistik', cat:'Firma', n:'Logistik', y:1972, rp:50, d:'Neue Verkaufsregionen kosten 40 % weniger.'},
  // Motor
  {id:'e_v', cat:'Motor', n:'V-Motoren', y:1970, rp:20, d:'V6, V8 und V12 bauen.'},
  {id:'e_boxer', cat:'Motor', n:'Boxermotor', y:1970, rp:25, d:'Flacher Boxermotor mit tiefem Schwerpunkt.'},
  {id:'e_sohc', cat:'Motor', n:'Obenliegende Nockenwelle (OHC)', y:1970, rp:30, d:'Höhere Drehzahlen und mehr Leistung.'},
  {id:'e_dohc', cat:'Motor', n:'Zwei Nockenwellen (DOHC)', y:1978, rp:80, d:'Noch höhere Drehzahlen, 4 Ventile möglich.'},
  {id:'e_4v', cat:'Motor', n:'Mehrventiltechnik', y:1980, rp:60, d:'3, 4 und 5 Ventile pro Zylinder.'},
  {id:'e_alukopf', cat:'Motor', n:'Alu-Zylinderkopf', y:1972, rp:35, d:'Leichter und bessere Kühlung.'},
  {id:'e_alu', cat:'Motor', n:'Alu-Motorblock', y:1978, rp:70, d:'Deutlich leichterer Motor.'},
  {id:'e_forged', cat:'Motor', n:'Geschmiedete Teile', y:1974, rp:50, d:'Geschmiedete Kolben, Pleuel und Kurbelwellen für hohe Drehzahlen.'},
  {id:'e_mech', cat:'Motor', n:'Mechanische Einspritzung', y:1970, rp:40, d:'Genauere Gemischbildung als der Vergaser.'},
  {id:'e_efi', cat:'Motor', n:'Elektronische Einspritzung', y:1982, rp:90, d:'Sparsam, sauber und kräftig.'},
  {id:'e_di', cat:'Motor', n:'Direkteinspritzung', y:1998, rp:180, d:'Bestwerte bei Verbrauch und Leistung.'},
  {id:'e_turbo', cat:'Motor', n:'Turbolader', y:1974, rp:100, d:'Mehr Leistung aus kleinem Hubraum.'},
  {id:'e_twin', cat:'Motor', n:'Biturbo', y:1986, rp:160, d:'Zwei Turbolader, weniger Turboloch.'},
  {id:'e_kat', cat:'Motor', n:'Oxidationskatalysator', y:1974, rp:40, d:'Senkt die Emissionen um 35 %.'},
  {id:'e_kat3', cat:'Motor', n:'Geregelter Katalysator', y:1984, rp:90, d:'Senkt die Emissionen um 60 %.'},
  {id:'e_hybrid', cat:'Motor', n:'Hybridantrieb', y:1997, rp:260, d:'Benziner plus Elektromotor.'},
  {id:'e_elek', cat:'Motor', n:'Elektromotor', y:2004, rp:380, d:'Leise, sauber, kein Auspuff.'},
  // Karosserie
  {id:'b_zink', cat:'Karosserie', n:'Verzinkter Stahl', y:1974, rp:40, d:'Rostschutz: zuverlässiger und etwas sicherer.'},
  {id:'b_hss', cat:'Karosserie', n:'Hochfester Stahl', y:1985, rp:90, d:'Sicherer bei gleichem Gewicht.'},
  {id:'b_alu', cat:'Karosserie', n:'Alu-Karosserie', y:1990, rp:150, d:'Leicht und stabil, aber teuer.'},
  {id:'b_cfk', cat:'Karosserie', n:'Kohlefaser', y:2000, rp:300, d:'Extrem leicht, sehr teuer.'},
  {id:'b_crumple', cat:'Karosserie', n:'Knautschzone', y:1970, rp:30, d:'Passive Sicherheit.'},
  {id:'b_airbag', cat:'Karosserie', n:'Airbags', y:1984, rp:100, d:'Fahrer- und Beifahrerairbag.'},
  {id:'b_side', cat:'Karosserie', n:'Seitenairbags', y:1994, rp:140, d:'Rundum-Schutz.'},
  // Fahrwerk & Antrieb
  {id:'f_disc', cat:'Fahrwerk', n:'Scheibenbremsen', y:1970, rp:20, d:'Scheibenbremsen und Bremssättel.'},
  {id:'f_vent', cat:'Fahrwerk', n:'Belüftete Scheiben', y:1982, rp:60, d:'Bremsen bleiben kühl.'},
  {id:'f_ind', cat:'Fahrwerk', n:'Einzelradaufhängung', y:1970, rp:35, d:'Besseres Fahrverhalten und Komfort.'},
  {id:'f_sport', cat:'Fahrwerk', n:'Sportfahrwerk', y:1974, rp:50, d:'Straff und präzise.'},
  {id:'f_air', cat:'Fahrwerk', n:'Luftfederung', y:1988, rp:140, d:'Höchster Komfort.'},
  {id:'f_abs', cat:'Fahrwerk', n:'ABS', y:1979, rp:110, d:'Antiblockiersystem.'},
  {id:'f_esp', cat:'Fahrwerk', n:'ESP', y:1995, rp:170, d:'Elektronisches Stabilitätsprogramm.'},
  {id:'t_auto', cat:'Antrieb', n:'Automatikgetriebe', y:1970, rp:40, d:'Komfortabel schalten lassen.'},
  {id:'t_5', cat:'Antrieb', n:'5-Gang-Getriebe', y:1976, rp:45, d:'Sparsamer auf der Autobahn.'},
  {id:'t_6', cat:'Antrieb', n:'6-Gang-Getriebe', y:1990, rp:90, d:'Noch feiner abgestuft.'},
  {id:'t_dct', cat:'Antrieb', n:'Doppelkupplung', y:2003, rp:190, d:'Schaltet blitzschnell.'},
  {id:'t_awd', cat:'Antrieb', n:'Allradantrieb', y:1972, rp:70, d:'Traktion im Gelände und bei Nässe.'},
  {id:'t_lsd', cat:'Antrieb', n:'Sperrdifferenzial', y:1970, rp:35, d:'Besserer Vortrieb in Kurven und im Gelände.'},
  // Innenraum
  {id:'i_leder', cat:'Innenraum', n:'Lederausstattung', y:1970, rp:30, d:'Edles Innenmaterial.'},
  {id:'i_servo', cat:'Innenraum', n:'Servolenkung', y:1972, rp:35, d:'Leichteres Lenken.'},
  {id:'i_klima', cat:'Innenraum', n:'Klimaanlage', y:1975, rp:60, d:'Kühle Luft im Sommer.'},
  {id:'i_kass', cat:'Innenraum', n:'Kassettenradio', y:1975, rp:25, d:'Musik zum Mitnehmen.'},
  {id:'i_cd', cat:'Innenraum', n:'CD-Spieler', y:1986, rp:60, d:'Digitaler Klang.'},
  {id:'i_navi', cat:'Innenraum', n:'Navigationssystem', y:1996, rp:120, d:'Nie wieder verfahren.'},
  {id:'i_info', cat:'Innenraum', n:'Infotainment', y:2009, rp:200, d:'Touchscreen und Smartphone-Anbindung.'}
];

/* ---------- Marketing ---------- */
const CAMPAIGNS = [
  {id:'flyer', n:'Flugblätter', y:1950, cost:60, mo:1, fans:400, aw:.02},
  {id:'news', n:'Zeitungsanzeigen', y:1950, cost:220, mo:2, fans:1800, aw:.05},
  {id:'radio', n:'Radiospots', y:1950, cost:550, mo:2, fans:4500, aw:.08},
  {id:'messe', n:'Stand auf der Automesse', y:1950, cost:1500, mo:1, fans:9000, aw:.12},
  {id:'tv', n:'Fernsehwerbung', y:1960, cost:2200, mo:3, fans:16000, aw:.18},
  {id:'spons', n:'Sportsponsoring', y:1975, cost:4500, mo:6, fans:32000, aw:.22},
  {id:'web', n:'Internetwerbung', y:1998, cost:1200, mo:2, fans:14000, aw:.12},
  {id:'social', n:'Social-Media-Kampagne', y:2008, cost:2400, mo:3, fans:45000, aw:.25}
];

/* ---------- Konstruktionsoptionen ----------
   Jede Option: n = Name, y/r = Freischaltung, Kennzahlen als Zuschläge */
const OPT = {
  material:[
    {n:'Stahl', y:1900, w:1, s:0, c:0, rel:0},
    {n:'Verzinkter Stahl', r:'b_zink', w:1.02, s:.04, c:180, rel:.04},
    {n:'Hochfester Stahl', r:'b_hss', w:.94, s:.10, c:420, rel:.05},
    {n:'Aluminium', r:'b_alu', w:.70, s:.08, c:1600, rel:.05},
    {n:'Kohlefaser', r:'b_cfk', w:.55, s:.12, c:5200, rel:.03}
  ],
  airbag:[
    {n:'Nichts', y:1900, s:0, c:0},
    {n:'Fahrerairbag', r:'b_airbag', s:.18, c:260},
    {n:'Front-Airbags', r:'b_airbag', y:1990, s:.26, c:420},
    {n:'Rundum-Airbags', r:'b_side', s:.36, c:780}
  ],
  passive:[
    {n:'Nichts', y:1900, s:0, c:0, w:0},
    {n:'Knautschzone', r:'b_crumple', s:.14, c:120, w:20},
    {n:'Sicherheitsgurte & Kopfstützen', r:'b_crumple', y:1974, s:.22, c:200, w:25},
    {n:'Sicherheitszelle', r:'b_hss', y:1988, s:.32, c:380, w:40},
    {n:'Aktiver Insassenschutz', r:'b_side', y:2004, s:.40, c:650, w:45}
  ],
  layout:[
    {n:'Reihe', k:'I', y:1900, cyl:[3,4,5,6], w:1, c:1, smooth:1},
    {n:'V', k:'V', r:'e_v', cyl:[6,8,10,12], w:.92, c:1.18, smooth:1.1},
    {n:'Boxer', k:'B', r:'e_boxer', cyl:[2,4,6], w:.95, c:1.12, smooth:1.05, low:1}
  ],
  block:[
    {n:'Gusseisen', y:1900, w:1, c:0, rel:0},
    {n:'Aluminium', r:'e_alu', w:.72, c:120, rel:-.01}
  ],
  head:[
    {n:'Gusseisen', y:1900, w:1, c:0, cool:0},
    {n:'Aluminium', r:'e_alukopf', w:.85, c:50, cool:.02},
    {n:'Alu-Silizium', r:'e_alu', y:1990, w:.82, c:90, cool:.04}
  ],
  piston:[{n:'Standard', y:1900, rpm:0, c:0, rel:0},{n:'Leichtbau', r:'e_forged', rpm:500, c:40, rel:.01},{n:'Geschmiedet', r:'e_forged', y:1980, rpm:1000, c:90, rel:.02}],
  rod:[{n:'Standard', y:1900, rpm:0, c:0},{n:'Stahl, geschmiedet', r:'e_forged', rpm:700, c:60},{n:'Titan', r:'e_forged', y:1990, rpm:1400, c:260}],
  crank:[{n:'Standard', y:1900, rpm:0, c:0},{n:'Geschmiedet', r:'e_forged', rpm:800, c:70},{n:'Knüppelstahl', r:'e_forged', y:1988, rpm:1500, c:220}],
  cam:[
    {n:'Stößel (OHV)', k:'OHV', y:1900, pk:3000, rl:5200, tq:1, c:0},
    {n:'Obenliegend (SOHC)', k:'SOHC', r:'e_sohc', pk:3700, rl:6600, tq:1.04, c:60},
    {n:'Zwei Wellen (DOHC)', k:'DOHC', r:'e_dohc', pk:4400, rl:8000, tq:1.08, c:150},
    {n:'DOHC + Verstellung', k:'VVT', r:'e_dohc', y:1992, pk:4400, rl:8200, tq:1.12, wide:1.35, c:260}
  ],
  valves:[
    {n:'2', v:2, y:1900, tq:1, rpm:0, c:0},
    {n:'3', v:3, r:'e_4v', tq:1.03, rpm:300, c:40, needs:1},
    {n:'4', v:4, r:'e_4v', tq:1.06, rpm:700, c:80, needs:2},
    {n:'5', v:5, r:'e_4v', y:1990, tq:1.07, rpm:900, c:130, needs:2}
  ],
  fuelsys:[
    {n:'Vergaser', k:'Carb', y:1900, tq:1, eco:1, em:1, c:0},
    {n:'Doppelvergaser', k:'TCarb', y:1900, tq:1.04, eco:.94, em:1.05, c:60},
    {n:'Mechanische Einspritzung', k:'MFI', r:'e_mech', tq:1.06, eco:1.05, em:.9, c:150},
    {n:'Elektronische Einspritzung', k:'EFI', r:'e_efi', tq:1.08, eco:1.18, em:.75, c:180},
    {n:'Direkteinspritzung', k:'DI', r:'e_di', tq:1.12, eco:1.32, em:.68, c:330}
  ],
  fueltype:[
    {n:'Normalbenzin', y:1900, tq:1, rel:0, run:1},
    {n:'Super', y:1900, tq:1.04, rel:-.01, run:1.05},
    {n:'Super Plus', y:1975, tq:1.07, rel:-.02, run:1.1},
    {n:'Diesel', y:1950, tq:.97, rel:.03, run:1.28, diesel:1}
  ],
  intake:[
    {n:'Standard', y:1900, tq:1, c:0},
    {n:'Sportluftfilter', y:1965, tq:1.03, c:30, noise:.03},
    {n:'Kaltluftansaugung', y:1980, tq:1.05, c:70, noise:.05}
  ],
  turbo:[
    {n:'Nichts', y:1900, b:0, c:0},
    {n:'Einzelturbo', r:'e_turbo', b:1, c:450},
    {n:'Biturbo', r:'e_twin', b:2, c:900}
  ],
  tconf:[
    {n:'Klein (schnelles Ansprechen)', y:1900, boost:.2, lag:.7},
    {n:'Mittelgroß', y:1900, boost:.35, lag:1},
    {n:'Groß (viel Druck)', y:1900, boost:.55, lag:1.5}
  ],
  tpreset:[
    {n:'Sparsam', y:1900, f:.75, rel:.02},
    {n:'Ausgewogen', y:1900, f:1, rel:0},
    {n:'Leistungsstark', y:1900, f:1.25, rel:-.05}
  ],
  exhaust:[{n:'Einzel', y:1900, tq:1, c:0, noise:0},{n:'Doppel', y:1955, tq:1.03, c:80, noise:.04},{n:'Sportauspuff', y:1965, tq:1.05, c:160, noise:.08}],
  manifold:[{n:'Kurzer Gusseisenkrümmer', y:1900, tq:1, c:0},{n:'Rohrkrümmer', y:1960, tq:1.03, c:70},{n:'Fächerkrümmer', y:1970, tq:1.06, c:150}],
  cat:[{n:'Nichts', y:1900, em:1.6, tq:1, c:0},{n:'Oxidationskat', r:'e_kat', em:1.05, tq:.98, c:120},{n:'Geregelter Kat', r:'e_kat3', em:.65, tq:.985, c:200}],
  gearbox:[
    {n:'Manuell', y:1900, eco:1, comfort:0, perf:1, c:0, g:[3,4,5,6], gy:{5:'t_5',6:'t_6'}},
    {n:'Automatik', r:'t_auto', eco:.9, comfort:.10, perf:.92, c:350, g:[3,4,5,6,8], gy:{5:1990,6:2000,8:2010}},
    {n:'Doppelkupplung', r:'t_dct', eco:1.04, comfort:.07, perf:1.08, c:800, g:[6,7], gy:{}}
  ],
  diff:[{n:'Offen', y:1900, off:0, h:0, c:0},{n:'Sperrdifferenzial', r:'t_lsd', off:.12, h:.05, c:120},{n:'Aktives Differenzial', r:'t_lsd', y:2004, off:.15, h:.10, c:500}],
  drive:[
    {n:'Hinterradantrieb', y:1900, h:.02, off:0, w:0, c:0, eco:1},
    {n:'Vorderradantrieb', y:1900, h:-.02, off:.02, w:-30, c:0, eco:1.03, util:.05},
    {n:'Allradantrieb', r:'t_awd', h:.05, off:.30, w:90, c:600, eco:.92}
  ],
  assist:[{n:'Nichts', y:1900, h:0, s:0, c:0},{n:'ABS', r:'f_abs', h:.04, s:.08, c:300},{n:'ABS + ASR', r:'f_abs', y:1987, h:.06, s:.10, c:420},{n:'ESP', r:'f_esp', h:.10, s:.16, c:550}],
  susp:[
    {n:'Standard', y:1900, h:0, comfort:0, off:.05, c:0},
    {n:'Einzelradaufhängung', r:'f_ind', h:.10, comfort:.06, off:.03, c:220},
    {n:'Sportfahrwerk', r:'f_sport', h:.22, comfort:-.06, off:-.05, c:380},
    {n:'Geländefahrwerk', y:1900, h:-.06, comfort:.02, off:.20, c:260},
    {n:'Luftfederung', r:'f_air', h:.12, comfort:.20, off:.10, c:1300},
    {n:'Adaptives Fahrwerk', r:'f_air', y:2003, h:.24, comfort:.16, off:.06, c:1900}
  ],
  brake:[
    {n:'Trommel', y:1900, b:1, c:0},
    {n:'Scheibe', r:'f_disc', b:1.25, c:60},
    {n:'Belüftete Scheibe', r:'f_vent', b:1.45, c:110},
    {n:'Keramik', r:'f_vent', y:2004, b:1.8, c:1500}
  ],
  caliper:[
    {n:'Keine', y:1900, b:1, c:0},
    {n:'1 Kolben', r:'f_disc', b:1.05, c:30},
    {n:'2 Kolben', r:'f_disc', b:1.1, c:60},
    {n:'4 Kolben', r:'f_vent', b:1.18, c:150},
    {n:'6 Kolben', r:'f_vent', y:1998, b:1.25, c:320}
  ],
  tiretype:[
    {n:'Gewöhnliche', y:1900, grip:1, off:0, comfort:.02, c:0},
    {n:'Sportreifen', y:1972, grip:1.12, off:-.06, comfort:-.03, c:80},
    {n:'Geländereifen', y:1900, grip:.9, off:.22, comfort:-.02, c:90},
    {n:'Niederquerschnitt', y:1988, grip:1.18, off:-.10, comfort:-.05, c:160},
    {n:'Rennreifen', r:'c_renn', grip:1.32, off:-.2, comfort:-.1, c:400}
  ],
  interior:[
    {n:'Einfach', y:1900, comfort:.06, pres:0, c:0, w:0},
    {n:'Standard', y:1900, comfort:.14, pres:.05, c:180, w:15},
    {n:'Gehoben', r:'i_leder', comfort:.22, pres:.14, c:520, w:30},
    {n:'Luxus', r:'c_lux', comfort:.32, pres:.30, c:1600, w:50}
  ],
  imat:[
    {n:'Stoff', y:1900, comfort:0, pres:0, c:0},
    {n:'Kunstleder', y:1900, comfort:.01, pres:.03, c:60},
    {n:'Leder', r:'i_leder', comfort:.05, pres:.12, c:420},
    {n:'Alcantara', r:'i_leder', y:1995, comfort:.05, pres:.16, c:650}
  ],
  ifunc:[
    {n:'Einfach', y:1900, comfort:0, pres:0, c:0},
    {n:'Servolenkung', r:'i_servo', comfort:.05, pres:.02, c:160, h:.02},
    {n:'Servo + Klimaanlage', r:'i_klima', comfort:.12, pres:.06, c:520},
    {n:'Komfortpaket', r:'i_klima', y:1990, comfort:.18, pres:.10, c:900},
    {n:'Premiumpaket', r:'i_navi', y:2004, comfort:.24, pres:.16, c:1500}
  ],
  ent:[
    {n:'Einfach', y:1900, comfort:0, pres:0, c:0},
    {n:'Radio', y:1950, comfort:.02, pres:.01, c:60},
    {n:'Kassettenradio', r:'i_kass', comfort:.04, pres:.03, c:140},
    {n:'CD-Spieler', r:'i_cd', comfort:.06, pres:.05, c:260},
    {n:'Navigationssystem', r:'i_navi', comfort:.09, pres:.09, c:700},
    {n:'Infotainment', r:'i_info', comfort:.12, pres:.12, c:1100}
  ],
  acoustic:[
    {n:'Einfach', y:1900, comfort:0, pres:0, c:0, w:0},
    {n:'Gedämmt', y:1900, comfort:.05, pres:.03, c:140, w:20},
    {n:'Premium-Dämmung', y:1982, comfort:.10, pres:.07, c:420, w:35}
  ],
  spoiler:[
    {n:'Ohne', y:1900, df:0, cd:0, c:0},
    {n:'Spoilerlippe', y:1965, df:.08, cd:.005, c:40},
    {n:'Heckflügel', y:1972, df:.2, cd:.02, c:180},
    {n:'Flügel + Diffusor', y:1990, df:.32, cd:.015, c:500}
  ],
  rim:[{n:'Stahlfelge'},{n:'Speichen'},{n:'5-Loch'},{n:'Sternspeiche'},{n:'Turbine'},{n:'Mehrspeiche'},{n:'Chromkappe'},{n:'Aero-Felge'}]
};
const TIRE_BRANDS = [
  {id:'vel', n:'Vellmann', col:'#e0262a', grip:1.06, h:.05, off:-.04, c:1.35, pros:['Hervorragende Handhabung','Hervorragender Griff'], cons:['Preis','Geländetauglich']},
  {id:'nor', n:'Nordreif', col:'#2a6fe0', grip:1.04, h:.03, off:-.02, c:1.2, pros:['Gute Handhabung','Guter Griff'], cons:['Preis','Geländetauglich']},
  {id:'kai', n:'Kaiyo', col:'#e8e8e8', grip:.97, h:-.03, off:.06, c:.9, pros:['Geländetauglich','Preis'], cons:['Handhabung','Griff']},
  {id:'gra', n:'Granit', col:'#f2c230', grip:.98, h:.03, off:-.03, c:.85, pros:['Gute Handhabung','Preis'], cons:['Geländetauglich','Griff']}
];
const RIM_SIZES = [[13,1900],[14,1900],[15,1900],[16,1980],[17,1990],[18,1997],[19,2002],[20,2008],[21,2012],[22,2015]];

/* Lackarten (v0.7) */
const FINISHES = [
  {n:'Uni', y:1946, c:0, att:0, pres:0, d:'Einfarbiger Decklack – günstig und robust.'},
  {n:'Metallic', y:1955, c:60, att:3, pres:3, d:'Feine Metallpigmente glitzern im Licht.'},
  {n:'Perleffekt', y:1988, c:140, att:5, pres:6, d:'Schimmert je nach Blickwinkel in einem anderen Farbton.'},
  {n:'Matt', y:2008, c:220, att:6, pres:7, d:'Seidenmatte Oberfläche – auffällig, aber pflegeintensiv.'}
];

/* Ausstattungslinien (v0.9) */
const TRIM_NAMES = ['Basis', 'Comfort', 'Elegance', 'Sport', 'Sport Plus', 'GT', 'Luxus', 'Eco', 'Allrad', 'Offroad', 'Executive', 'Performance'];

/* Wissenswertes (v0.12): schaltet in den Info-Fenstern die genauen Auswirkungen (▲/▼) frei */
const KNOW = [
  {id:'w_engbase', n:'Motorblock & Hubraum', y:1970, rp:20, k:['layout', 'cyl', 'block', 'head', 'bore', 'stroke']},
  {id:'w_body', n:'Karosserie & Sicherheit', y:1971, rp:25, k:['material', 'airbag', 'passive']},
  {id:'w_tires', n:'Reifen & Felgen', y:1971, rp:25, k:['tiretype', 'rim', 'tireW', 'rimStyle']},
  {id:'w_drive', n:'Getriebe & Antrieb', y:1972, rp:30, k:['gearbox', 'gears', 'diff', 'drive', 'assist']},
  {id:'w_kurbel', n:'Kurbeltrieb', y:1972, rp:30, k:['piston', 'rod', 'crank', 'limits']},
  {id:'w_chassis', n:'Fahrwerk & Bremsen', y:1973, rp:35, k:['susp', 'brakeF', 'brakeR', 'calF', 'calR', 'discF', 'discR']},
  {id:'w_head', n:'Zylinderkopf & Drehzahl', y:1973, rp:35, k:['cam', 'valves', 'rpm']},
  {id:'w_inside', n:'Innenraum & Komfort', y:1974, rp:35, k:['interior', 'imat', 'seats', 'ifunc', 'ent', 'acoustic']},
  {id:'w_fuel', n:'Kraftstoff & Gemisch', y:1975, rp:40, k:['fuelsys', 'fueltype', 'intake', 'mix']},
  {id:'w_design', n:'Design & Aerodynamik', y:1975, rp:30, k:['finish', 'spoiler', 'morph']},
  {id:'w_market', n:'Marktforschung', y:1976, rp:45, k:['market'], d:'Zeigt in allen Info-Fenstern, wie sich eine Wahl auf die Marktbewertung Ihrer Zielgruppen auswirkt.'},
  {id:'w_exh', n:'Auspuff & Abgas', y:1977, rp:40, k:['exhaust', 'manifold', 'cat']},
  {id:'w_quality', n:'Qualitätsmanagement', y:1978, rp:45, k:['q']},
  {id:'w_turbo', n:'Aufladung', y:1980, rp:50, k:['turbo', 'tconf', 'tpreset']},
  {id:'w_ev', n:'Elektroantrieb', y:2000, rp:60, k:['evkw', 'evkwh']}
];
KNOW.forEach(w => TECH.push({id:w.id, cat:'Wissenswertes', n:'Wissen: ' + w.n, y:w.y, rp:w.rp, know:w.k,
  d:w.d || 'Erklärt in den Info-Fenstern genau, was diese Einstellungen bewirken – mit allen Vor- und Nachteilen als Zahlen.'}));
const knowOf = k => KNOW.find(w => w.k.includes(k));
