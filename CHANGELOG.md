# Changelog

Alle nennenswerten Änderungen an Pik Dame werden hier dokumentiert.
Format nach [Keep a Changelog](https://keepachangelog.com/de/), Versionierung nach [SemVer](https://semver.org/lang/de/)

## [2.148.3] - 2026-12-04

### Changed
- Debug-Ansicht: meldet auch, warum ein Boss-Auftritt gar nicht startet
- Debug-Ansicht: neue Seite „Optionen“ mit den gespeicherten Einstellungen des Geräts

## [2.148.2] - 2026-12-03

### Fixed
- Boss-Auftritt: Auf dem iPhone brach er nach etwa einer Sekunde ab und die Seite startete neu (Vorspann). Der Wirbel braucht jetzt rund ein Sechstel des Grafikspeichers.

## [2.148.1] - 2026-12-03

### Changed
- Debug-Ansicht: zeigt und meldet, wann der Boss-Auftritt öffnet und warum er schließt (Zeit, Tipp, Tisch verlassen)

## [2.148.0] - 2026-12-03

### Changed
- Auslagen am Tisch: Jeder Block eines Mitspielers trägt vorne dessen Bild aus dem Spielerchip
  (gleiche Farbe, gleiches Zeichen). So ist auf einen Blick klar, wem ein Block gehört, auch wenn
  die Blöcke anders sortiert sind als die Chips.
- Hinweise wie Tipps, Rundensprüche und Fehlermeldungen stehen am Tisch jetzt in der Leiste über
  deiner Hand, über der Zeile mit Kartenzahl und Punkten, statt mitten im Bild. Auslagen, Stapel,
  Aktionsknöpfe und Handkarten bleiben frei. Auf dem Startbildschirm und in der Lobby erscheint der
  Hinweis oben über dem Logo statt über Knöpfen und Plätzen.
- Am Computer sind die Handkarten auf großen Bildschirmen etwas größer (bei 1440 × 900 etwa 9 %),
  auf Laptops bleiben sie so groß wie bisher. Auch 15 bis 16 Karten passen weiter in eine Reihe.

## [2.147.3] - 2026-12-03

### Changed
- Das Docker-Image gibt es nur noch für amd64 (arm64, etwa für Raspberry Pi, entfällt)

## [2.147.2] - 2026-12-03

### Fixed
- Nach der Anmeldung (Passkey, Passwort, Link) zeigte der Startbildschirm noch die Daten des Gast-Namens:
  Stufe 1, Tages-Challenge offen, falsche Kartenhaus-Etagen. Jetzt gilt sofort der Kontoname

## [2.147.1] - 2026-12-03

### Fixed
- Der Boss-Auftritt lief nach „Nochmal“ oder „Nächste Etage“ unsichtbar unter dem Studio-Vorspann ab; jetzt
  beginnt er erst, wenn der Vorspann weg ist

## [2.147.0] - 2026-12-03

### Changed
- Kartenhaus: Der Auftritt des Bosses dauert jetzt bei jedem Kampf etwa 4,5 Sekunden statt
  knapp 2 – erst der Alarm, dann dreht sich seine Karte herein, danach erscheinen Name,
  seine Regel und „Leben gegen Leben“ nacheinander, und das ganze Bild steht noch einen
  Moment still. Ein Tipp überspringt ihn wie bisher jederzeit, „Boss-Effekte“ unter
  „Optionen“ schaltet ihn ganz ab

## [2.146.2] - 2026-12-03

### Fixed
- Kartenhaus: Etagen 1–9 verzeihen jetzt Fehler. Ein Blatt kommt nur noch ins
  Kartenhaus, wenn man es auch mit ein paar schwächeren Zügen gewinnen kann,
  nicht nur auf einem einzigen Weg, und jede Etage ist ein Stück schwerer als die
  vorige. Im Dezember sind deshalb die Etagen 6 bis 9 neu gemischt; schon geholte
  Sterne bleiben.

## [2.146.1] - 2026-12-03

### Changed
- Abhängigkeiten aktualisiert (automatischer Dependabot-Check): ws 8.23.0→8.23.1

## [2.146.0] - 2026-12-03

### Changed
- Das Projekt heißt auf GitHub jetzt `floriandeutsch89/pikdame` (vorher `pikdame-local`):
  Docker-Image `ghcr.io/floriandeutsch89/pikdame`, Links im Spiel und in der Doku zeigen auf die neue Adresse
- Abhängigkeiten aktualisiert (automatischer Dependabot-Check): cross-spawn 7.0.6→7.1.2
- Abhängigkeiten aktualisiert (automatischer Dependabot-Check): ws 8.22.0→8.23.0

### Fixed
- Jahresrückblick: Lieblingsgegner und Stammtisch zählen jetzt alle Stammtisch-Partien seit Jahresbeginn, auch die vor dem Start der Jahreszählung. Bisher fehlten sie, und Siege und Niederlagen gegen den Lieblingsgegner stimmten nicht
- Der Hinweis auf der Lieblingsgegner-Karte sagt jetzt genau, was ab wann gezählt ist

## [2.145.1] - 2026-11-23

### Changed
- Abhängigkeiten aktualisiert (automatischer Dependabot-Check): jsdom 31.0.0→31.0.1

## [2.145.0] - 2026-11-13

### Changed
- Der „Joker-Tag“ der Tagesserie wird nicht mehr angezeigt (Fortschritt,
  Abzeichen, Hinweis nach der Partie). Er wirkt weiter still im Hintergrund:
  Ein einzelner verpasster Tag lässt die Serie nicht reißen

## [2.144.0] - 2026-11-13

### Added
- Zuglicht: Ein weicher Lichtschein liegt auf dem Tisch vor dem Platz, der am Zug ist,
  und wandert mit, wenn der Zug weitergeht – bei den Mitspielern unter ihrem Namen, bei
  dir über deiner Hand. In jedem Erscheinungsbild, auch im Kartenhaus und bei „2 gegen 2“
- Neu unter „Optionen“ → „Spielhilfen“: „Zuglicht“ schaltet den Lichtschein aus

## [2.143.0] - 2026-11-13

### Added
- Deine Auslage im Flug: Legst du Karten aus oder an, gleiten sie nacheinander
  aus der Hand an ihren Platz in deiner Auslage, statt dort einfach zu
  erscheinen. Das Spiel wartet dabei nie: Du kannst sofort weiterspielen, und
  dein nächster Zug beendet den Flug
- Beim Joker-Tausch bleibt der Joker liegen, bis deine Karte bei ihm ankommt
- Abschaltbar unter „Optionen“ → „Spielhilfen“ → „Eigene Auslage“; wer am
  Gerät „Bewegung reduzieren“ eingestellt hat, sieht die Karten wie bisher
  sofort in der Auslage

## [2.142.0] - 2026-11-13

### Changed
- Die Ablage zeigt ihre Dicke: Unter der obersten Karte schauen Kartenkanten hervor,
  je mehr Karten im Stapel liegen, desto mehr (eine Kante je zwei Karten, höchstens
  sieben). So siehst du auf einen Blick, wie viel du mit der Ablage aufnimmst; die
  Zahl am Stapel bleibt

## [2.141.0] - 2026-11-13

### Added
- Spielende: Der Punkteverlauf zeichnet sich selbst. Die Linien laufen in gut
  einer Sekunde von Runde zu Runde, bei jedem Führungswechsel blitzt kurz eine
  Markierung in der Farbe des neuen Führenden auf, Namen und Endstände erscheinen
  am Ziel. Alle Knöpfe sind sofort bedienbar
- Optionen → Darstellung: „Punkteverlauf zeichnen“ schaltet das ab
  (bei „Bewegung reduzieren“ im System steht das Diagramm ohnehin sofort fertig da)

### Changed
- Abhängigkeiten aktualisiert (automatischer Dependabot-Check): hono 4.13.13→4.13.18

## [2.140.0] - 2026-11-13

### Added
- Haustier: Ab Stufe 12 zieht eine Katze bei dir ein. Sie liegt rechts neben deinem Ablagestapel (im Querformat und am Desktop unter den Stapeln), ohne etwas zu verdecken. In Ruhe liegt sie, bist du am Zug, richtet sie sich auf. Sie blinzelt, zuckt mit dem Schwanz und reagiert auf dein Spiel: Herzchen, wenn du die Pik Dame auslegst, ein Hüpfer beim Rundensieg, angelegte Ohren, wenn du mit der Dame erwischt wirst, ein Gähnen bei langen Zügen. Bist du weg, schläft sie.
  Gewählt wird sie unter „Optionen“ (mit Konto). Ihr Halsband trägt deine Spielerfarbe.
- Streicheln: Tippe die Katze an oder fahr mit dem Finger über sie, dann schnurrt sie, kneift die Augen zu und es steigen Herzchen auf. Sie bleibt dabei, wie sie ist: liegend oder sitzend.
- Wer Stufe 12 schon erreicht hat, sieht auf dem Startbildschirm einmal die Karte „Eine Katze wartet auf dich“; ein Tipp darauf öffnet die Auswahl in den Optionen.
- Optionen: „Haustiere am Tisch“ blendet sie auf diesem Gerät aus.

### Removed
- Die Spielhilfe „Hinweis bei wenigen Karten“ gibt es nicht mehr. Wer nur noch eine oder zwei Karten hält, wird am Tisch nicht mehr markiert: Darauf zu achten gehört zum Spiel. Die Kartenzahl steht weiter an jedem Platz.

## [2.139.0] - 2026-11-13

### Added
- Debug-Ansicht: „Bericht kopieren“ legt alle Werte als Text in die Zwischenablage,
  zum Einfügen in eine Fehlermeldung (ohne Anmelde- oder Sitzplatz-Geheimnisse)

### Changed
- Debug-Ansicht (Optionen → „Debug-Ansicht“) ist jetzt live und hat vier Seiten:
  Layout, Netz (Laufzeit zum Server, Nachrichten, Datenmenge, Verbindungsabbrüche),
  Render (Bilder pro Sekunde, Zeichendauer, Fehler) und Spiel (Phase, Runde, wer dran ist, Stapel)
- Der Seiten-Knopf blättert, der Käfer klappt die Werte ein, ein Tipp auf die Werte
  schiebt das Feld in die nächste Ecke – alles bleibt auf dem Gerät gespeichert

## [2.138.0] - 2026-11-12

### Added
- Zehn neue Abzeichen-Familien mit je drei Stufen: Volles Haus (Satz mit allen 8 Karten eines Werts), Asse hoch (6+ Asse in einer Runde), Wechselstube (Joker getauscht), Blitzrunde (in höchstens 5 eigenen Zügen ausgemacht), Durchmarsch (Partie in höchstens 5 Runden gewonnen), Punktlandung (genau die Zielpunktzahl), Stapelräuber (Ablagestapel aufgenommen), Teamgeist (Siege in „2 gegen 2“), Stammgast (Partien am Stammtisch, 10/50/100) und Frühaufsteher (Partie zwischen 5 und 7 Uhr beendet).
  Gezählt wird ab jetzt; nur die Stammtisch-Partien zählen von Anfang an mit.

## [2.137.0] - 2026-11-12

### Added
- Neue Reaktion am Tisch: Staunen 😲, ab Stufe 7

### Changed
- Bots antworten jetzt auf alle Reaktionen, auch auf die freigespielten
  (ab Stufe 14), die Feiertags-Emotes und 🎂 am Ehrentag
- Bots beziehen ihre Antwort auf das, was gerade am Tisch passiert ist: Wer
  nach einer gewonnenen Runde jubelt, bekommt ein Grummeln vom Bot mit den
  meisten Minuspunkten, ein Bot mit der Pik Dame auf der Hand reagiert
  ertappt, und bei „2 gegen 2“ jubelt der Partner mit
- Auf ⏳, 🐢, 👀 und 🤔 antwortet der Bot, der gerade am Zug ist

## [2.136.0] - 2026-11-12

### Added
- Neue Reaktion am Tisch: Daumen nach unten 👎, von Anfang an verfügbar.

## [2.135.2] - 2026-11-12

### Changed
- Abhängigkeiten aktualisiert (automatischer Dependabot-Check): @hono/node-server 2.1.5→2.1.8

### Security
- WebSocket-Bibliothek `ws` 8.22.2→8.23.0: Der Server begrenzt jetzt die Zahl der automatisch gesendeten Pong-Antworten, die auf den Versand warten (Schutz vor Überlastung durch Ping-Fluten).

## [2.135.1] - 2026-11-12

### Added
- Zurück am Tisch: Warst du kurz weg (anderer Tab, andere App), fasst eine Einblendung zusammen, was die Mitspieler inzwischen ausgelegt, angelegt und abgeworfen haben

## [2.135.0] - 2026-11-12

### Changed
- Statistik: Drei Reiter statt einer langen Seite: „Ich“ (deine Zahlen, Stammtisch, Erfolge), „Bestenliste“ und „Partien“. Jeder passt am Handy etwa auf einen Bildschirm.
- Statistik: „Alle Partien“ neben den letzten Partien führt direkt zum Reiter „Partien“; dort steht jetzt, wie viele Partien die Zahlen umfassen und was die Balken zeigen.
- Statistik: Im Querformat nutzt das Blatt die Breite, „Ich“ steht in zwei Spalten. Die Spalten der Bestenliste stoßen nicht mehr aneinander.
- Tagesrätsel: Die Punkte werden beim Lösen nicht mehr mitgezählt, weder für die Auswahl noch für ausgelegte Karten. Rechnen gehört zum Rätsel; die Punkte stehen erst da, wenn der Tag vorbei ist.

## [2.134.3] - 2026-11-12

### Changed
- Joker-Auswahl: Jede Möglichkeit zeigt jetzt die Auslage als Karten, der Platz des Jokers ist markiert. Gefragt wird in der Reihenfolge der Karten, niedrige zuerst. Im Querformat stehen die Möglichkeiten nebeneinander.

## [2.134.2] - 2026-11-11

### Added
- Statistik: Unter deinen Zahlen steht jetzt dein Platz an jedem Stammtisch, den dein Gerät kennt („Platz 2 · 2 Siege in 7 Partien“). Ein Tipp öffnet die ganze Bilanz

## [2.134.1] - 2026-11-11

### Changed
- Kartenhaus im Dezember: neues Blatt für die Boss-Etage 15. Auf dem bisherigen waren drei Sterne praktisch nicht zu holen.
  Boss-Blätter werden künftig nur gewählt, wenn auch drei Sterne erreichbar sind

### Fixed
- „… ist dran“ und der Ring am Mitspieler wechseln erst, wenn dessen Karten gelandet sind. Vorher sprang die Markierung schon zum Nächsten, während die Karten des Vorgängers noch flogen (auf „Schnell“ deutlich sichtbar). Dein eigener Zug wartet darauf nicht

## [2.134.0] - 2026-11-11

### Added
- Boss-Kämpfe im Kartenhaus: Ab Dezember sind die Etagen 10, 15 und 20 Duelle um Lebenspunkte gegen Karo-Bube, Kreuz-König und Pik Dame.
  Was du auslegst, kostet den Boss Leben; Kombos aus mehreren Auslagen in einem Zug treffen härter
- Sterne auf Boss-Etagen: ein Sieg, ein Sieg mit mindestens 150 Leben, ein Sieg mit mindestens 300 Leben

## [2.133.0] - 2026-11-11

### Added
- Tagesrätsel: Karten lassen sich an eine liegende Auslage anlegen (Karte wählen, Auslage antippen)

### Changed
- Tagesrätsel übersichtlicher: das Ziel steht zuerst, darunter der Zwischenstand („Ausgelegt 30 von 200“ mit Balken) und eine kurze Anleitung
- Tagesrätsel: nur noch ein Hauptknopf – „Auslegen“, solange Karten gewählt sind, sonst „Prüfen“
- Tagesrätsel: Auslagen zeigen ihre Punkte und lassen sich über den Pfeil zurück auf die Hand holen
- Tagesrätsel: „Lösung zeigen“ ist ein leiser Link und braucht zwei Tipps, weil es das Rätsel ohne EP beendet
- Tagesrätsel: nach dem Lösen zeigt das Blatt die Auslagen statt der Starthand

### Fixed
- Tagesrätsel: Schließen und wieder Öffnen leert die Auslagen nicht mehr – der Stand bleibt erhalten

## [2.132.5] - 2026-11-11

### Added
- Sieben neue Abzeichen für die Boss-Kämpfe im Kartenhaus (noch nicht aktiv): „Bubenschreck“, „Königsmörder“ und „Damenopfer“ für den Sieg,
  „Hinterhalt? Welcher Hinterhalt?“, „Rüstungsknacker“ und „Fluchbrecher“ für drei Sterne, „Hofstaat gestürzt“ für alle drei Bosse eines Monats mit drei Sternen

### Changed
- Abzeichen-Namen ohne „/in“: Kartenstapler, Kartenkünstler, Hochstapler, Polier, Baumeister

## [2.132.4] - 2026-11-11

### Changed
- Vorbereitung für Boss-Kämpfe im Kartenhaus: Boss-Feld mit antippbaren Fähigkeiten, Lebensbalken, Auftritt und Treffer-Effekte (noch nicht aktiv)
- Neue Option „Boss-Effekte“ unter „Spielhilfen“: schaltet Auftritt und Treffer-Effekte der Boss-Etagen ab

## [2.132.3] - 2026-11-11

### Changed
- Vorbereitung für Boss-Kämpfe im Kartenhaus: Blätter der Boss-Etagen werden nach eigener Regel gewählt (noch nicht aktiv)

## [2.132.2] - 2026-11-11

### Changed
- Vorbereitung für Boss-Kämpfe im Kartenhaus (noch nicht aktiv)

## [2.132.1] - 2026-11-11

### Changed
- Der pulsierende Schein an den Stapeln (du darfst ziehen) braucht keine Rechenzeit mehr, solange du überlegst: schont Akku und ältere Handys

## [2.132.0] - 2026-11-11

### Changed
- Die Spielerliste für Statistik und Tisch ist deutlich kleiner (bei 500 Spielern rund 70 statt 260 KB): schnellerer Start, weniger mobile Daten
- Der Tisch zeichnet bei Zügen der Mitspieler die eigene Hand nicht mehr neu und rechnet das Layout pro Zug nur noch einmal: ruhigeres Bild auf älteren Handys

## [2.131.1] - 2026-11-11

### Fixed
- Eine Anmeldung mit Passwort hält laufende Partien nicht mehr für einen Moment an

## [2.131.0] - 2026-11-11

### Changed
- Jahresrückblick-Zähler und die vom Server gebauten Kartenhaus-Monate liegen jetzt in der Datenbank; vorhandene Daten werden beim ersten Start übernommen

## [2.130.0] - 2026-11-10

### Changed
- „Meine Partien“ behält jetzt alle beendeten Partien, nicht mehr nur die letzten 200 des ganzen Servers
- Partien-Historie und Server-Statistik liegen in der Datenbank; vorhandene Daten werden beim ersten Start übernommen
- Wird ein Konto gelöscht, erscheint es in den Partien der Mitspieler als „Gelöschtes Konto“ statt mit Namen

## [2.129.2] - 2026-11-10

### Fixed
- Liegen in einem Satz Joker (z. B. Ass + 2 Joker), lassen sich jetzt wieder alle passenden Karten anlegen, auch zwei auf einmal: Ein Joker weicht dafür auf eine freie Farbe aus

## [2.129.1] - 2026-11-09

### Fixed
- Zurück aus dem Hintergrund: Ein Zug direkt nach dem Wiederverbinden brachte kurz
  „Bitte zuerst ein Spiel erstellen oder mit einem Code beitreten.“ – er wartet
  jetzt, bis der Platz am Tisch wieder steht

## [2.129.0] - 2026-11-09

### Changed
- Abhängigkeiten aktualisiert: ws 8.22.1→8.22.2, @simplewebauthn/server 14.0.3→14.1.0
- Kartenhaus, Etagen 11 bis 20: deutlich fairer. Die Bots bekommen nur noch 0 bis 60 statt 100 bis 160 Punkte Vorgabe, auf den Etagen 11 bis 14 sitzt statt eines dritten Zen-Bots ein Schwer-Bot. Die Sonderregeln jeder Etage bleiben, wie sie sind
- Die Etagen 11 bis 20 im November und Dezember haben neue Blätter: Jedes ist von Zen gewonnen und von einem guten Spieler mit kleinen Fehlern oft genug zu schaffen. Deine bisherigen Sterne bleiben

## [2.128.2] - 2026-11-04

### Fixed
- Startbildschirm am PC: steht im Vollbild jetzt mittig statt oben am Rand,
  ohne sichtbaren Streifen links und rechts, und ist auf großen Monitoren größer
- Spiel-Lobby am PC: Spiel-Code und Spieleranzahl links, Sitzordnung rechts,
  beide Spalten gleich hoch; die Hausregeln stehen zweispaltig darunter

## [2.128.1] - 2026-11-02

### Fixed
- Kartenhaus: Die Etagen 12, 15 und 19 im November und die Etagen 15 und 17 im Dezember haben neue, faire Blätter. Die alten ließen sich mit solidem Spiel kaum gewinnen.
- Kartenhaus: Jede Etage ab 11 muss jetzt auch mit solidem Spiel gewinnbar sein, bevor sie ins Monatsblatt kommt.

## [2.128.0] - 2026-11-02

### Changed
- Statistik: Die letzten Partien laufen jetzt von links nach rechts, die neueste steht rechts.

## [2.127.0] - 2026-10-31

### Added
- Eigene Tischmotive: Unter „Optionen“ → „Darstellung“ → „Tischmotiv“ wählst du ein Motiv, das dezent in deinen Tisch geprägt ist – nur auf deinem Gerät, die anderen am Tisch sehen es nicht. Sieben Motive zum Freischalten:
  - über Stufen: „Vier Farben“ (ab Stufe 5), „Lorbeerkranz“ (ab Stufe 15) und „Krone“ (ab Stufe 25)
  - über seltene Abzeichen: „Eule“ (Nachteule), „Brillant“ (Royal Flush), „Pik Dame“ (Damenlegende) und „Kartenhaus“ (Lehrling: ein gekröntes Kartenhaus)
- An Feiertagen und Geburtstagen hat das Festmotiv am Tisch Vorrang, danach ist wieder dein Motiv zu sehen. Standard bleibt der Tisch ohne Motiv
- Neue Tischmotive stehen bei den Belohnungen im Stufenaufstieg und auf der Karte des Abzeichens, das sie freischaltet

## [2.126.1] - 2026-10-31

### Fixed
- Die Festmotive im Tisch (Kürbis, Stiefel, Tanne, Feuerwerk, Kleeblatt, Nest, Torte) sind gestochen scharf statt verpixelt; vor allem auf dem iPhone wirkten sie grob.

## [2.126.0] - 2026-10-31

### Added
- Auch an Nikolaus, Weihnachten, Silvester, Neujahr und Ostern ist ein Motiv dezent in den Tisch geprägt: ein gefüllter Nikolausstiefel, ein Tannenbaum mit Stern, ein Feuerwerk, ein vierblättriges Kleeblatt und ein Osternest – jedes in eigener Farbe, hinter allen Karten, und alle Texte bleiben so gut lesbar wie überall am Tisch
- Geburtstag am Tisch: Sitzt jemand an seinem Geburtstag (mit Geburtstagsgruß) an einem privaten Tisch oder am Stammtisch, sehen alle dort eine Geburtstagstorte im Tisch – ohne Datum und ohne zu verraten, wer Geburtstag hat; nie in Tages-Challenge, Kartenhaus oder Tutorial. Fällt der Geburtstag auf einen Feiertag, hat am Tisch die Torte Vorrang

## [2.125.4] - 2026-10-31

### Fixed
- Das Feiertagsbild im Tisch (an Halloween der Kürbis) sitzt jetzt mittig im Tisch zwischen den Mitspielern oben und der Kartenleiste unten – in jedem Format – und bleibt an seinem Platz, wenn die Karten auf- oder zugeklappt werden

## [2.125.3] - 2026-10-31

### Fixed
- Eigene Züge: Die fliegende Karte beim eigenen Ziehen, Aufnehmen und Abwerfen zieht nicht mehr über die Stapel – im Querformat flog die abgeworfene Karte bisher quer über den Nachziehstapel, am Desktop blieb die gezogene Karte kurz über beiden Stapeln hängen. Weg, Tempo und Ausblenden bleiben wie gewohnt; über einem Stapel ist die Karte nur nicht mehr zu sehen

## [2.125.2] - 2026-10-31

### Fixed
- Seltenheit im Trophäenschrank: Die Prozente erscheinen jetzt sofort, nicht erst ab 20 aktiven Konten.
- Getrennte Mitspieler: Läuft ihre Wartezeit ab, geht es am Rundenende, bei Pause und Aufgeben zuverlässig weiter (der Tisch blieb vereinzelt hängen).

## [2.125.1] - 2026-10-31

### Fixed
- **Minimieren ist keine Zustimmung:** Wer zwischen zwei Runden kurz die App minimiert, wird nicht mehr übergangen. „Nächste Runde“ wartet auch auf getrennte Mitspieler, bis sie zurück sind und bestätigt haben; der Knopf zeigt dann „Warte auf Ben (getrennt)…“. Dasselbe gilt für die Abstimmungen zu Pause und Aufgeben. Erst wenn jemand länger als 75 Sekunden weg bleibt (dann spielt auch ein Bot für ihn), entscheiden die übrigen ohne ihn, damit der Tisch nicht hängen bleibt. Wer das Spiel verlassen hat, blockiert nie
- Züge der Mitspieler: Nachziehstapel und Ablage flackern nicht mehr, wenn eine Karte fliegt. Die Ablage zeigt sofort und durchgehend die Karte, die wirklich oben liegt; die fliegende Karte blendet neben den Stapeln weich ein und aus und zieht nie mehr über einen Stapel – auch im Querformat, wo sie bisher quer über den Nachziehstapel flog

## [2.125.0] - 2026-10-31

### Added
- Seltenheit im Trophäenschrank: Jedes Abzeichen zeigt, wie viel Prozent der
  Spieler es erreicht haben („12 %“), auch die noch gesperrten. Unter 10 % ist
  es selten und trägt einen goldenen Funken; die Details nennen den Anteil für
  jede Stufe („Von 12 % der Spieler erreicht“). Gezählt werden Konten, die schon
  gespielt haben (Partie, Tagesrätsel oder Kartenhaus); auf Servern mit weniger
  als 20 solchen Konten bleibt die Anzeige aus

## [2.124.1] - 2026-10-31

### Fixed
- Am Stammtisch sehen jetzt alle die Bot-Stärke an den Bot-Kärtchen im Spiel, nicht nur der
  Organisator: Wer dazukam, sah sie bisher nur, wenn die Bots verschieden stark spielten. Das gilt
  für jeden Tisch mit mehreren Spielern; umstellen kann sie weiter nur der Organisator.
- Die letzten Partien im Stammtisch-Blatt nennen die Stärke der Bots wie „Meine Partien“, etwa
  „Uwe (Mittel)“. Partien von vorher zeigen weiter „(Bot)“.

## [2.124.0] - 2026-10-31

### Added
- Halloween auch am Spieltisch: Am 31. Oktober ist ein Kürbis dezent in den Tisch geprägt – auf den dunklen Tischen in warmem Kürbis-Orange, in der Küche hell im Holz; hinter allen Karten, ohne Platz zu kosten, und alle Texte bleiben so gut lesbar wie überall am Tisch
- An Halloween trägt die Pik-Dame-Ansage einen Hexenhut

### Changed
- Abhängigkeiten aktualisiert: ws 8.22.0→8.22.1

## [2.123.0] - 2026-10-31

### Added
- Die Züge der Mitspieler und Bots sind jetzt zu sehen: Die gezogene Karte fliegt vom
  Stapel zu ihrem Namen, eine aufgenommene Ablage dorthin, neue Auslagen gleiten in ihre
  Gruppe und der Abwurf landet auf der Ablage – alles in gut einer halben Sekunde, mit
  leisem Klang. Bei „Schnell“ geht es doppelt so flott, damit nichts hinterherhinkt.
  Mit der Systemeinstellung „Bewegung reduzieren“ bleibt es bei den Klängen.
- Abschaltbar in den Optionen unter „Spielhilfen“ › „Züge der Mitspieler“: Dann zeigt der
  Tisch die Züge wie bisher sofort und ohne Klänge.

## [2.122.4] - 2026-10-31

### Fixed
- Häkchen, Kreuz und Schloss sind jetzt Symbole statt Emoji: im Tagesrätsel
  (gelöst, abgelehnte Auslage), bei „Tagesziel erreicht“, im Konto („Passkey
  hinzugefügt“, „Passwort gespeichert“), am gewählten Kartenrücken, an
  erreichten Abzeichen-Stufen und an gesperrten Abzeichen im Trophäenschrank
- Der Hinweis beim Antippen einer gesperrten Tischfarbe, Reaktion oder eines
  gesperrten Kartenrückens zeigt das Schloss-Symbol statt des Emoji

## [2.122.3] - 2026-10-27

### Fixed
- „Ergebnis teilen“ (Tages-Challenge und Rätsel) teilt wieder das Ergebnis
  samt Link statt nur den Link
- Kartenhaus: Ein beim Herunterfahren gerade fertig gewordenes Stockwerk wird
  sofort gespeichert und kann den Stand nach einem Neustart nicht mehr überschreiben

## [2.122.2] - 2026-10-25

### Fixed
- Siegesjubel „Katzen-Konfetti“: Die Ohren der hellen Katze verschwinden nicht mehr auf dem hellen Ergebnisblatt – jede Katze hat jetzt einen durchgehenden Umriss, rosa Innenohren und Schnurrhaare, und das Kinn wird nicht mehr abgeschnitten

## [2.122.1] - 2026-10-25

### Fixed
- Legt ein Bot die Pik Dame aus, dreht sie jetzt jedes Mal den Kopf – bei Zen-Bots und schnellem Bot-Tempo brach die Animation bisher sofort wieder ab

## [2.122.0] - 2026-10-24

### Added
- Neues Abzeichen? Es meldet sich sofort: Oben gleitet eine Karte ins Bild –
  mit dem Abzeichen, seinem Namen, der Stufe und wofür es das gab. Antippen
  öffnet es im Trophäenschrank (am Tisch blendet Antippen die Karte nur aus),
  Wegwischen oder × schließt sie. Mehrere kommen nacheinander, bei vielen fasst
  eine Karte den Rest als „+N weitere Abzeichen“ zusammen. Hand, Stapel und
  Zugleiste bleiben dabei frei
- Abzeichen einer Runde (z. B. „Autsch!“, „Monsterrunde“, „Ringschluss“) gibt es
  jetzt schon am Rundenende statt erst am Spielende; die Übersicht am Spielende
  listet sie weiter mit
- Was erst nach Tagesende feststeht (Tagesbester, Damen-Magnet des Tages) und
  was du verdient hast, während die App zu war, kommt beim nächsten Öffnen –
  jedes Abzeichen genau einmal, auch wenn du auf mehreren Geräten spielst

### Changed
- Saison-Abzeichen melden sich mit derselben Karte statt als Textmeldung

## [2.121.0] - 2026-10-24

### Changed
- Die Kachel „2 gegen 2“ auf dem Startbildschirm teilt nicht mehr sofort aus, sondern öffnet zuerst die Lobby mit
  „2 gegen 2“: Freunde einladen, Teamnamen und Bot-Stärke wählen, dann starten – freie Plätze übernehmen wie gewohnt
  Bots.

## [2.120.0] - 2026-10-24

### Added
- „2 gegen 2“ gibt es jetzt auch am Stammtisch: Die Partie zählt in der Partienliste, bei den Partien der
  Mitspieler und fürs Wochenziel, aber nicht für Siege, Direktvergleich und Revanche-Serie – dort zählt
  weiter jeder für sich. Ein kurzer Hinweis in der Bilanz sagt das.
- Das Stammtisch-Blatt zeigt die letzten drei Partien: Tag, Sieger und Punkte, eine Teampartie mit
  „2 gegen 2“, beiden Paaren und beiden Teamständen.

### Changed
- Im Stammtisch-Blatt bleiben „Platz nehmen“ und „Schließen“ immer sichtbar; auf breiten Bildschirmen
  stehen die letzten Partien neben der Tabelle.
- Nach einer Teampartie am Stammtisch verspricht die Revanche kein Serienspiel mehr.

## [2.119.0] - 2026-10-24

### Changed
- Vorbereitung für ein Zen-Netz, das auch „2 gegen 2“ spielt: Training und
  Bots kennen jetzt die Teams. Bis ein solches Netz ausgeliefert wird, spielt
  Zen bei „2 gegen 2“ wie bisher ohne Netz

## [2.118.1] - 2026-10-24

### Fixed
- Tagesrätsel: Das Ziel heißt jetzt „X Punkte auslegen, bevor du abwirfst“
  statt „in einem Zug“, und der Hinweis sagt „Mindestens eine Karte bleibt zum
  Abwerfen“

## [2.118.0] - 2026-10-24

### Added
- Neuer Spielmodus „2 gegen 2“: zwei Teams zu zweit, über Kreuz gesetzt. Am Tisch
  gelten die gewohnten Regeln, jeder legt nur an seinen eigenen Auslagen an – die
  Punkte der Partner zählen zusammen, das erste Team mit 2000 Punkten gewinnt
- Auf dem Startbildschirm startet „2 gegen 2“ mit einem Tipp: du und ein Bot gegen
  zwei Bots. Mit Freunden wählt der Gastgeber „2 gegen 2“ in der Lobby; dort zeigt
  jeder Platz sein Team (A/B), „Team wechseln“ setzt dich ins andere Team, und
  jedes Team kann sich vor dem Start einen Namen geben
- Am Tisch sind dein Partner, deine und seine Auslagen in der Teamfarbe umrandet
  und mit „Team“ (oder „Team“ und dem Teamnamen) beschriftet; das andere Team trägt
  dezenter einen Streifen in seiner Farbe und seinen Namen, falls es sich einen
  gegeben hat. Unter der Hand steht der Teamstand („Wir 550:600 Gegner“, mit genug
  Platz beide Teamnamen), die Balken zeigen den Weg des Teams bis 2000
- Rundenende und Spielende zeigen beide Teams mit ihrer Summe und darunter, was
  jeder beigetragen hat; der Punkteverlauf hat eine Linie pro Team
- Ein Teamsieg zählt für beide Partner: Siege, Erfahrungspunkte, Tagesziele und
  Erfolge wie in einer normalen Partie. „Meine Partien“ zeigt Teampartien mit Partner
- Alle Bots spielen bei „2 gegen 2“ auf derselben Stufe; Zen spielt dort so stark wie Schwer

## [2.117.0] - 2026-10-24

### Changed
- Vorbereitung für den Spielmodus „2 gegen 2“: Wertung (ein Team spielt bis
  2000 Punkte), Spielende, Teamnamen, Bots und Fortschritt kennen jetzt
  Zweierteams (im Spiel noch nicht wählbar)

## [2.116.0] - 2026-10-24

### Added
- Im Konto-Dialog steht unter deinem Namen jetzt deine E-Mail-Adresse samt
  Status „bestätigt“ – sichtbar nur für dich

## [2.115.0] - 2026-10-24

### Changed
- Abhängigkeiten aktualisiert (automatischer Dependabot-Check): body-parser 2.3.0→2.4.0
- Abhängigkeiten aktualisiert (automatischer Dependabot-Check): fast-uri 3.1.8→3.1.9

## [2.114.0] - 2026-10-23

### Changed
- Der Admin-Bereich gehört jetzt zu einem Spielerkonto mit Admin-Rolle: Admins
  finden im Konto-Dialog den Punkt „Admin-Bereich“ und bestätigen sich dort
  noch einmal mit ihrem Passkey (ohne Passkey mit dem Passwort des Kontos)
- Eine Admin-Sitzung endet nach 15 Minuten ohne Aktivität, spätestens nach
  8 Stunden, beim Abmelden im Spiel und sobald die Rolle entzogen wird
- Neuer Bereich „Protokoll“ im Admin-Bereich: wer wann was getan hat
  (365 Tage, Adressen nur gekürzt)

### Removed
- Das eigene Admin-Passwort (`PIKDAME_ADMIN_TOKEN`) mit dem Anmeldefenster des
  Browsers. Admins bestimmt jetzt der Betreiber über `PIKDAME_ADMINS` oder
  `node scripts/admin-role.js`

## [2.113.0] - 2026-10-23

### Changed
- Die Anbieterangaben im Impressum kommen jetzt aus der Server-Konfiguration statt aus dem Quellcode. Fehlen sie, zeigt die Seite deutlich „Impressum nicht konfiguriert“.

## [2.112.0] - 2026-10-23

### Changed
- Spielerprofile (Statistik, Abzeichen, Tagesaufgaben, Rätsel- und Kartenhaus-Sterne) liegen jetzt in der Datenbank statt in einer Datei; beim ersten Start wird die alte Datei einmalig übernommen
- Kein Profil wird mehr gelöscht: Früher fielen ab 500 Profilen die mit den wenigsten Partien weg, jetzt bleibt jedes erhalten
- Die Statistik-Rangliste zeigt die 500 besten Profile, das eigene Profil ist immer dabei
- Stammtische (Mitglieder, Bilanz, Revanche-Serie, Gruppenziele) liegen jetzt in der Datenbank statt in einer Datei; beim ersten Start wird die alte Datei einmalig übernommen
- Ein bestätigtes Konto ist in der Datenbank fest mit seinem Spielerprofil verbunden; ein Profil mit Konto lässt sich erst nach dem Konto löschen
- Bestätigungs-, Anmelde- und Abmelde-Links aus Mails sowie Anmeldungen werden schneller gefunden

## [2.111.0] - 2026-10-23

### Added
- Tagesrätsel und Tutorial: Jeder Versuch wird wie im Kartenhaus mit
  Spielername, Ergebnis und Verlauf 90 Tage lang gespeichert (Rätsel:
  Fehlversuche, Lösungszeit, Aufgeben; Tutorial: erreichter Schritt, Zeit je
  Schritt, Überspringen). Die Admin-Seite zeigt im Bereich „Festhänger“ nun
  auch, an welchem Rätsel und an welchem Tutorial-Schritt Spieler hängen
  bleiben und warum.
- Datenschutzerklärung: Der Abschnitt zu den Spielversuchen nennt jetzt auch
  Tagesrätsel und Tutorial.

## [2.110.0] - 2026-10-23

### Changed
- Datenbank aufgeräumt: Tages-Challenge und Kartenhaus-Versuche speichern Tage
  als Datum und Zeitpunkte als Zeitstempel mit Zeitzone, die Spalten heißen
  eindeutig (`game_day`, `player_key`, `started_at` …); `play_events` heißt
  jetzt `play_attempts`, Monat und Etage stehen in eigenen Spalten. Für Betreiber:
  die Umstellung läuft beim ersten Start einmal von selbst, alle Daten bleiben
  erhalten; eigene SQL-Abfragen auf die alten Namen bitte anpassen
  (docs/admin/play-attempts.md).

## [2.109.0] - 2026-10-23

### Added
- Kartenhaus: Jeder Versuch einer Etage wird mit Spielername, Ergebnis und
  Verlauf (Punkte, Züge, Grund für einen fehlenden Stern oder Abbruch) 90 Tage
  lang gespeichert. Die Admin-Seite zeigt daraus im neuen Bereich
  „Festhänger“, auf welcher Etage Spieler hängen bleiben und warum.
- Datenschutzerklärung: Abschnitt zu den gespeicherten Spielversuchen.

### Fixed
- Nach einem Server-Neustart konnte ein Tisch selten einfrieren: Das Spiel lief
  weiter, aber niemand bekam mehr den aktuellen Spielstand zu sehen.

## [2.108.0] - 2026-10-23

### Changed
- Die Tages-Challenge speichert Bestenliste und Versuche jetzt in der
  Datenbank. Ein Neustart des Servers direkt nach dem Start oder Ende einer
  Challenge kann den Versuch nicht mehr verlieren, und ein doppelter Tipp auf
  „Starten“ beginnt nie zwei gewertete Spiele.

## [2.107.0] - 2026-10-23

### Changed
- Gegner-Chips: Der Geber-Stern sitzt als kleiner Knopf am Gesicht, und „getrennt“
  hängt als Schild am unteren Rand. So passen Bot-Namen wie „Waltraud“ oder „Manfred“
  auch mit drei Gegnern auf dem Handy ganz in den Chip.

### Fixed
- Gegner-Chips: Die Kartenzahl beginnt unter dem Namen statt unter dem Gesicht und
  überlappt nicht mehr den Ring des Bots am Zug oder den Geber-Stern.

## [2.106.0] - 2026-10-23

### Changed
- Der Server speichert Konten nur noch in PostgreSQL und startet ohne
  Datenbank nicht mehr. Die SQLite-Notlösung ist entfernt.
- Die Datenbank wird beim Start über nummerierte Migrationen aktualisiert;
  bestehende Datenbanken werden dabei unverändert übernommen.

### Fixed
- Wer unter dem Namen eines noch unbestätigten Kontos spielte, bekam nach der
  Partie einen Konto-Fortschritt angezeigt, obwohl nichts gebucht wurde.

## [2.105.1] - 2026-10-23

### Fixed
- Tages-Challenge: Eine angefangene Challenge lässt sich über die Kachel wieder fortsetzen, auch wenn du zwischendurch einen anderen Tisch, das Tutorial oder das Kartenhaus gespielt hast oder die App gleich nach dem Öffnen antippst. Vorher hieß es „schon gespielt“, ohne Weg zurück ins Spiel.
- Tages-Challenge: Nach einem Server-Update wartet die laufende Challenge wieder bis Mitternacht auf dich. Vorher wurde sie nach 30 Minuten still aufgeräumt, wenn du beim Update gerade online warst, und der Tagesversuch blieb verbraucht.
- Tages-Challenge: Ist deine Partie wirklich verloren gegangen, bekommst du sofort einen neuen Versuch, nicht erst nach dem nächsten Server-Neustart. Ein Versuch oder ein Ergebnis kurz vor einem Update geht nicht mehr verloren.
- Tages-Challenge: Läuft deine Challenge noch (etwa auf einem anderen Gerät), sagt das Blatt „läuft noch“ statt „schon gespielt“.

## [2.105.0] - 2026-10-23

### Added
- Das Licht am Tisch folgt der Tageszeit (deutsche Zeit): morgens kühler,
  tagsüber wie gewohnt, abends hängt eine warme Lampe über der Tischmitte,
  nachts ist sie gedimmt. Das Licht wechselt unmerklich, Minute für Minute;
  Karten, Farben und Schrift bleiben gleich und mindestens so gut lesbar wie
  tagsüber. Wer im System „Mehr Kontrast“ eingestellt hat, spielt immer im
  Tageslicht.

## [2.104.0] - 2026-10-23

### Changed
- Ein Blatt „Optionen“ überall: Das Zahnrad am Tisch öffnet dasselbe Blatt wie auf dem Startbildschirm – mit Schaltern, Auswahlfeldern und Erklärzeilen statt Zeilen, die bei jedem Tipp zum nächsten Wert springen. Musik aus ist jetzt ein Tipp auf „Aus“, nicht drei Tipps über „Mittel“ und „Laut“
- Am Tisch steht oben „Dieser Tisch“: die Hausregeln zum Nachlesen, die Spielregeln und der Spielverlauf – auf einer Kartenhaus-Etage mit ausgeblendeter Etagenkarte auch „Kartenhaus-Etage · Anzeigen“. Die Spielregeln lassen sich damit auch mitten im Spiel öffnen
- Am Tisch neu in den Optionen: Musikstück, Kartenrücken, Siegesjubel und die Sprache – ein Sprachwechsel zeichnet den Tisch sofort neu. Nur der Vorspann bleibt dem Startbildschirm vorbehalten
- Vollbild und die Tutorial-Hinweise sind Schalter; die Tutorial-Hinweise lassen sich damit im Tutorial jederzeit aus- und wieder einschalten
- „Spiel aufgeben“ steht jetzt im Dialog hinter dem Haus-Symbol, direkt unter „Tisch verlassen“, und fragt mit zwei Tipps nach. Eine eigene Zustimmung lässt sich mit einem Tipp zurückziehen. Im Tutorial gibt es den Knopf nicht mehr – dort blockiert nichts ein neues Spiel
- Desktop: „Schließen“ bleibt in den Optionen immer sichtbar, auch wenn das Blatt scrollt
- Im Spiel-Wartebereich heißt es jetzt „Nur der Organisator kann Spieleranzahl, Sitzordnung und Hausregeln ändern.“

### Fixed
- Schlägt jemand vor, das Spiel aufzugeben, sagt die Meldung an die anderen, wo sie zustimmen können („Haus oben links › Spiel aufgeben“) – statt auf ein 🏳-Symbol zu verweisen, das es nicht gab
- Querformat: Im Dialog „Zum Startbildschirm?“ stehen Text und Knöpfe nebeneinander; vorher rutschte „Abbrechen“ aus dem Bild
- Die Hinweise zu Spiel-Tipps und Tutorial nennen jetzt „Optionen“ statt „Einstellungen“ bzw. „Menü“

## [2.103.0] - 2026-10-23

### Added
- Kartenhaus am Tisch: Die Etagenkarte neben den Stapeln hat ein ✕ und lässt sich damit ganz ausblenden – der Tisch sieht dann aus wie ein normaler Tisch, Stapel und Auslagen bekommen ihren Platz zurück. Die Wahl gilt auf allen Etagen und auch nach dem Neuladen. Das Schloss auf der Ablage bei „Ohne Ablage“ bleibt sichtbar.
- Zurück kommt die Etagenkarte über das Zahnrad: „Kartenhaus-Etage · Anzeigen“ zeigt die Regeln der Etage (Vorgabe, Risiko, Erschwernisse, Sterne) und legt sie mit „Am Tisch anzeigen“ wieder neben die Stapel.

### Fixed
- Konten: Startet ein weiterer Server, während gespielt wird, blockiert er die Konto-Datenbank nicht mehr kurz (konnte Anmeldungen mit „Konto-Datenbank nicht erreichbar“ abbrechen)

## [2.102.1] - 2026-10-23

### Fixed
- Gedämpfte Texte sind in allen sechs Erscheinungsbildern gut lesbar (mindestens 4,5:1), vor allem in Filz, Herzdame und Omas Küchentisch: Auslagen-Überschriften, Stapel-Beschriftungen, erledigte Zug-Schritte, „Farbe“ und die Zeile über der Hand, ebenso auf dem Startbildschirm
- „Nachziehen“ und „Ablage“ verblassen nicht mehr mit dem gerade gesperrten Stapel und stehen in voller Schriftfarbe, solange der Stapel zum Ziehen leuchtet
- Getrennte Mitspieler: Name und Kartenzahl im Chip bleiben lesbar, nur Bild und Fortschrittsbalken werden blasser
- Die Lichterkette (Weihnachten) und die Wunderkerze (Silvester) laufen nur noch an ihren Tagen. Den Rest des Jahres blieben sie unsichtbar im Hintergrund animiert und kosteten Akku

## [2.102.0] - 2026-10-23

### Changed
- Der Dezember-Schnee rieselt nur noch auf dem Startbildschirm. Am Tisch fällt er nicht mehr über die Karten und die Fenster dort, und während die App im Hintergrund ist, ruht er ganz – das schont den Akku

## [2.101.1] - 2026-10-22

### Fixed
- Konten: Starten mehrere Server gleichzeitig mit einer neuen Datenbank, schlug die Anmeldung nicht mehr mit „Konto-Datenbank nicht erreichbar“ fehl

## [2.101.0] - 2026-10-22

### Added
- Atmende Bots: Der Bot, der gerade am Zug ist, atmet im Takt seiner Stufe – Leicht zuckt unruhig, Mittel atmet gleichmäßig, Schwer holt tief Luft und hält kurz inne, Zen atmet kaum sichtbar. Ein Ring im Stil der Stufe liegt auf seinem Gesicht, im Chip und oben bei „… ist dran“
- Das Atmen folgt dem Bot-Tempo: bei „schnell“ doppelt so rasch, bei „langsam“ halb so rasch. Mit „Bewegung reduzieren“ bleibt der Ring stehen, ohne Bewegung

### Changed
- Der Chip des Spielers am Zug pulsiert nicht mehr ohne Ende: Ein ruhiger Rahmen zeigt, wer dran ist. Menschen atmen nicht – das schont den Akku, gerade wenn jemand lange überlegt
- Querformat: Die Gesichter in den Gegner-Chips sind etwas kleiner, damit der Ring Platz hat; die Chips bleiben gleich hoch

### Fixed
- Lange Namen in den Gegner-Chips enden mit „…“, statt mitten im Wort abgeschnitten zu werden; der Geber-Stern bleibt sichtbar

## [2.100.0] - 2026-10-22

### Added
- Die Pik Dame dreht den Kopf: Bei ihren echten Momenten wendet sie sich kurz zu dir und zurück – wenn du sie ziehst (das siehst nur du), wenn sie abgeworfen oder ausgelegt wird, und wenn jemand sie vom Stapel nimmt, dreht sie sich dort weg. Erwischt sie dich am Rundenende auf der Hand, zeigt sie sich neben deinem Namen, danach ihr Preis (−100)
- Mit der Systemeinstellung „Bewegung reduzieren“ hält sie die Kopfdrehung an und zeigt ihr Profil in der Kartenecke

### Fixed
- Theme „Filz“: Eine frisch gezogene Karte hat wieder ihren türkisen Rand statt eines goldenen, der kaum von der goldenen Auswahl zu unterscheiden war

## [2.99.0] - 2026-10-22

### Changed
- Kartenhaus: Jede geschaffte Etage steht jetzt als ihre Etagenkarte im Haus – dieselbe Karte wie am Tisch, mit Nummer, Sternen und gestrichelter Kante der Sonderregel. Je zwei Karten lehnen als Zelt aneinander, gekrönt sitzt die Pik Dame obenauf; die nächste Etage ist eine gestrichelte Karte.
- Kartenhaus: Beim ersten Öffnen im neuen Monat wird das Haus des Vormonats eingesammelt – Tippen überspringt das. Ohne Animationen sagt ein Hinweis, dass der Monat jetzt unter „Frühere Monate“ steht.

### Fixed
- Kartenhaus: Etagen, die noch gebaut werden oder diesen Monat geschlossen bleiben, erscheinen jetzt im Haus – schraffiert, mit Sanduhr oder Schloss.
- Kartenhaus im Querformat: Bei der nächsten Etage passt „Schließen“ ohne Scrollen unter den Spielen-Knopf.

## [2.98.0] - 2026-10-22

### Changed
- Kartenhaus: Ab Januar 2027 stellt der Server die Etagen jedes Monats selbst zusammen – kein Monat wiederholt sich mehr. Jedes Blatt ist vorher geprüft gewinnbar, und nach oben wird es gleichmäßig schwerer
- Kartenhaus: Ist eine Etage noch nicht fertig oder gibt es für sie kein geprüftes Blatt, bleibt sie geschlossen und sagt das, statt ein ungeprüftes Blatt auszuteilen

## [2.97.0] - 2026-10-22

### Changed
- Kartenhaus: Die Etagen ab 11 sind neu ausgewählt und fairer – jedes Blatt ist nachweislich gewinnbar, geübte Spieler haben eine echte Chance auf den Stern (Etage 11 etwa jedes zweite Mal), nach oben wird es gleichmäßig schwerer
- Kartenhaus: Ab November 2026 sind alle Etagen neu ausgewählt, auch 1 bis 10
- Kartenhaus-Übersicht und Regeln: Auch dort ist die Pik Dame auf der Hand jetzt ein Risiko statt einer Erschwernis (ausgelegt +100, auf der Hand −100), wie schon am Tisch
- Kartenhaus: Leichte Bots spielen auf einer Etage bei gleichen Zügen immer gleich – ein neuer Versuch ist wirklich dasselbe Spiel
- Oktober 2026: Die Etagen 1 bis 10 bleiben, wie sie sind; die Etagen 11 bis 20 sind neu. Schon verdiente Sterne auf 11 bis 20 bleiben erhalten

## [2.96.0] - 2026-10-22

### Added
- Kartenhaus am Tisch: Bei den Stapeln liegt die Etagenkarte – Nummer, dein
  Bestwert in Sternen, die Vorgabe und was auf der Etage gilt. Ein Tipp auf die
  Karte zeigt alle Regeln dieser Etage: was 1, 2 und 3 Sterne brauchen, die
  Bots, die Vorgabe und jede Erschwernis genau.
- Ab deinem zweiten Zug klappt die Etagenkarte auf Karte und Symbole zusammen.
  Ein Tipp auf die Symbole klappt sie wieder auf (und wieder zu); deine Wahl
  gilt dann auf jeder Etage.
- Vor dem ersten Zug einer Etage zeigt eine Startkarte Ziel, Erschwernisse und
  Risiko; „Los“ oder einfach ziehen. Wer dieselbe Etage neu lädt, sieht sie
  nicht noch einmal.
- „Ohne Ablage“: Die Ablage trägt ein Schloss; ein Tipp darauf erklärt die
  Regel, statt nichts zu tun.
- „Pik Dame auf der Hand“ erscheint am Tisch als Risiko (ausgelegt +100, auf
  der Hand −100), und die Pik Dame ist nach dem Austeilen kurz markiert.

## [2.95.0] - 2026-10-20

### Changed
- Das Blatt „Mehr“ heißt jetzt „Optionen“ (auch der Knopf am Startbildschirm) und ist in vier Gruppen geordnet: Ton, Darstellung, Spielhilfen, Allgemein
- Musik-Lautstärke und Anzeigegröße wählst du jetzt per Tipp auf einen Schalter; jede Größe zeigt sich dabei schon in ihrer Schriftgröße
- Die Sprache wechselst du oben rechts im Blatt („English“/„Deutsch“)
- Erklärungen sind auf eine kurze Zeile gekürzt, der Hinweis „gilt nur für dieses Gerät“ steht einmal am Ende
- Quer gehaltenes Handy und Desktop: zwei Spalten, am Desktop passt alles ohne Scrollen
- „Studio-Logo“ heißt jetzt „Vorspann“, die Auswahl „Nur beim ersten Start“ jetzt „Nur einmal“

## [2.94.2] - 2026-10-20

### Fixed
- Einstellungs-Blätter öffnen jetzt immer ganz oben statt dort, wo man sie verlassen hat
- Im Spiel zeigt die Debug-Ansicht wie die anderen Schalter „An“ oder „Aus“
- Die Trennlinien im Einstellungs-Blatt im Spiel haben keine gebogenen Enden mehr
- Die Kartenrücken-Galerie hat einen Schließen-Knopf

## [2.94.1] - 2026-10-20

### Changed
- Kartenhaus: Die Hilfe „So funktioniert das Kartenhaus“ zeigt die drei Sternstufen und die Erschwernisse ab Etage 11 jetzt als Liste; in der Kopfzeile steht „Sternen diesen Monat“

## [2.94.0] - 2026-10-20

### Removed
- Der wirkungslose Knopf „Name“ im Warteraum ist entfernt; den Namen legst du auf dem Startbildschirm fest.

## [2.93.1] - 2026-10-20

### Fixed
- Tägliches Rätsel („Bester Zug“, „Ausmachen“): „Auslegen“ prüft jede Auslage sofort und nennt bei einem Fehler den Grund. Eine ungültige Auswahl wird nicht mehr als Gruppe übernommen und kostet keinen Versuch.
- Rätsel-Hinweis klarer: Jede Auslage wird einzeln ausgelegt.

## [2.93.0] - 2026-10-20

### Changed
- Startbildschirm im Querformat und am Desktop (auch im Laptop-Browser) in
  zwei Spalten: links „Neues Spiel“ und Beitreten, rechts „Aufgaben“,
  Tutorial/Stammtisch und deine Stammtische – alles ohne Scrollen sichtbar.
  Im Hochformat bleibt alles, wie es war
- Ein Symbol pro Bedeutung: Stammtisch zeigt jetzt eine Gruppe (die einzelne
  Person bleibt das Konto), das Tagesrätsel eine Karte mit „?“ (die Glühbirne
  bleibt bei den Spiel-Tipps), die Challenge ein Siegertreppchen
- Symbole auf dem Startbildschirm in Textfarbe; Farbe zeigt nur noch den
  Zustand (Akzent = neu/offen, Gold = Sterne, Orange = Serie) – in jedem Theme
- Kartenhaus-Symbol mit Luft zwischen den Etagen, Symbole der Fußleiste etwas
  kräftiger

## [2.92.2] - 2026-10-20

### Fixed
- Englische Oberfläche: Tooltips, Screenreader-Beschriftungen und Platzhalter (z. B. „Spielmodi“, „Weitere Bereiche“, „Name des Stammtischs“) sind jetzt übersetzt.

## [2.92.1] - 2026-10-20

### Fixed
- Englische Oberfläche: „Rules“ und „More“ in der Fußleiste der Startseite sind jetzt übersetzt.
  Ebenso der Hinweistext über der Partien-Liste in der Statistik.

## [2.92.0] - 2026-10-20

### Added
- Kartenhaus: Jeden Monat baust du ein neues Kartenhaus mit 20 Etagen gegen die Bots – die Etagen 1–10 sind die bekannte Bot-Leiter, ab Etage 11 spielen drei Zen-Bots mit einer Erschwernis gegen dich
  Die Erschwernisse: Pik Dame auf der Hand, Ablage tabu oder Sterne nur, wenn du selbst ausmachst – auf Etage 20 alle drei.
  Bis zu 60 Sterne im Monat; Etage 11 öffnet sich nach Etage 10. Der erste Stern jeder Etage bringt pro Monat 10 EP, mit Konto auch für die Saison.
  Alle 20 Etagen in einem Monat: Das Kartenhaus ist gekrönt, die Pik Dame kommt obenauf (+50 EP).
  Frühere Monate bleiben mit Sternen und Krone im Archiv.
- Das Kartenhaus als Pyramide aus Kartenzelten: noch nicht freie Etagen als Bauplan, gebaute mit Nummer und Sternen, die nächste hervorgehoben; ein Tipp zeigt Bots, Vorgabe, Erschwernis und den Spielen-Knopf
- Neue Erfolge für gekrönte Monate: Lehrling (1), Polier/in (3) und Baumeister/in (12)

### Changed
- Der Bot-Turm wird zum Kartenhaus: Deine bisherigen Sterne zählen als Oktober 2026, Etagen 1–10 – wer Etage 10 geschafft hat, baut direkt auf Etage 11 weiter. Verdiente EP und Erfolge bleiben.
- Die Turm-Erfolge heißen jetzt Kartenstapler/in, Kartenkünstler/in, Hochstapler/in und Sternenhimmel und zählen deinen besten Monat
- Startbildschirm: „Heute“ heißt jetzt „Aufgaben“ und zeigt unter Tagesrätsel und Challenge das Kartenhaus mit Etage und Sternen; die Tagesaufgaben heißen jetzt Tagesziele
- Unter den Stammtischen steht kein Turm-Eintrag mehr, dort passen wieder drei Stammtische

## [2.91.0] - 2026-10-20

### Added
- Statistik: Mit einem neuen Namen erklärt das Blatt, was nach der ersten Partie hier steht, und bietet „Gegen Bots spielen“ an

### Changed
- Spielende: Der Sieger steht in einer Zeile oben, die Punkte nur noch in der Liste darunter. Gewinnst du selbst, leuchtet ein goldenes Banner „Du gewinnst die Partie!“
- Spielende: Dein eigenes Ergebnis steht direkt über „Neue Partie“: Platz und Abstand („165 hinter Klaus“), gewonnene Erfahrung mit Stufen-Balken, neue Erfolge, Tages-Challenge, Serie, Saisonplatz und deine Bilanz
- Spielende: Der Punkteverlauf ist am iPhone ohne Scrollen zu sehen; am großen Bildschirm steht das Ergebnis zweispaltig wie im Querformat
- Statistik: Jede Zahl nur noch einmal – Partien, Siege mit Quote und Bestwert (mit Tausenderpunkt); Titel und Stufe führen zu deinem Fortschritt
- Statistik: Die letzten Partien stehen als S/N-Kästchen mit Endstand statt als Linie
- Statistik: Deine Zeile in der Bestenliste ist am linken Rand markiert statt farbig hinterlegt

## [2.90.0] - 2026-10-20

### Changed
- Statistik, Rundenende und Challenge: Zahlen mit Tausenderpunkt (1.385) und echtem Minuszeichen, Daten in deiner Sprache (Erfolge, Diagramm-Achse, Challenge-Überschrift mit „19. Okt. 2026“ statt ISO-Datum)
- Symbole statt Emoji bei „Tages-Challenge“, „Wochenwertung“, „Neue Erfolge“, Joker-Anzeige, Challenge-Rückblick und den Belohnungen im Fortschritt
- Die eigene Zeile ist überall gleich markiert (Strich links, fett); der Rundensieger trägt statt einer grünen Zeile ein „Sieg“-Kennzeichen
- Punkteverlauf: Linien der anderen in voller Farbe (dünner), Beschriftung bleibt auch am Handy gut lesbar

### Fixed
- „1 Siege“, „1 Runden“, „1 Partien“ heißen jetzt „1 Sieg“, „1 Runde“, „1 Partie“ (Deutsch und Englisch)
- „777× Hand aus“ bricht nicht mehr hinter dem „×“ um
- Challenge-Tabelle: Namen stehen linksbündig, die doppelte „Dein Ergebnis“-Zeile entfällt

## [2.89.0] - 2026-10-19

### Added
- 13 neue Reaktionen am Tisch: 🃏 😅 🤞 👀 🙄 😬 🙃 🤝 😇 ☕ 🐢 🍻 ❤️ – freigeschaltet zwischen Stufe 20 und 40.

### Changed
- Die Reaktionsleiste zeigt zuerst deine meistgenutzten Reaktionen (gezählt auf diesem Gerät), der Rest liegt hinter einem Pfeil – sortiert wie auf der iPhone-Tastatur: Smileys, Natur, Essen, Aktivitäten, Objekte, Symbole. Ob die Leiste auf- oder zugeklappt ist, merkt sich das Gerät.

### Fixed
- Reaktionen und die Reaktionsleiste liegen immer vor den Bot-Sprüchen.

## [2.88.1] - 2026-10-19

### Changed
- Bot-Sprüche sind jetzt standardmäßig aus. Einschalten unter Einstellungen → „Bot-Sprüche“; wer sie dort schon einmal eingeschaltet hatte, behält sie.

## [2.88.0] - 2026-10-19

### Changed
- Tages-Challenge: Die Punkte der anderen siehst du erst, wenn deine eigene Partie
  vorbei ist (gespielt oder aufgegeben). Vorher steht nur da, wie viele heute schon
  gespielt haben; die Wochenwertung zählt bis dahin ohne den heutigen Tag.

## [2.87.0] - 2026-10-18

### Added
- Der Bot-Turm steht jetzt auch auf dem Startbildschirm, unter den Stammtischen:
  aktuelle Stufe und Sterne auf einen Blick, ein Tipp öffnet den Turm. Bei drei
  gemerkten Stammtischen weicht dafür der älteste (er bleibt gespeichert).

## [2.86.0] - 2026-10-18

### Changed
- Tagesrätsel-EP zählen jetzt auch für Konto und Saison-Rangliste (angemeldet), ohne als Partie zu zählen

## [2.85.1] - 2026-10-18

### Fixed
- Dialoge sind in allen Farbthemen gut lesbar: Überschriften, Links, Schalter, Auswahlfelder, Reiter und die Markierung der gewählten Bot-Stufe haben auf dem hellen Papier jetzt genug Kontrast.
- Hinweise (Toasts) bleiben auch über offenen Dialogen und über den Karten lesbar.
- Konto: Die Eingabefelder haben jetzt sichtbare Beschriftungen und deutliche Ränder.
- „Wirklich?“ im Stammtisch und „Ja, abwerfen“/„Ja, aufgeben“ im Küchentisch-Theme sind wieder gut lesbar.
- Gesperrte Erfolge und Kartenrücken: Name und Bedingung sind voll lesbar, nur Bild und Fläche treten zurück.
- „Was ist neu?“ zeigt die Abschnitte auf Deutsch (Neu, Geändert, Behoben …), Links in der Theme-Farbe, und mehrzeilige Einträge bleiben ein Punkt.

## [2.85.0] - 2026-10-18

### Added
- Bot-Turm: zehn feste Stufen gegen immer stärkere Bots, von zwei leichten bis zu drei Zen-Bots mit Punktevorgabe
  Jede Stufe ist eine Runde mit immer demselben Blatt. Ein Stern: mehr Punkte als jeder Bot samt Vorgabe, zwei: mindestens 100 Punkte vorn, drei: dazu selbst ausmachen.
  Ab einem Stern ist die nächste Stufe frei, Versuche sind unbegrenzt, der beste zählt. Zu finden unter „Dein Fortschritt“ (Tipp auf dein Profilbild).
- Der erste Stern jeder Turmstufe bringt einmal 25 EP, mit Konto auch für die Saison – ohne als Partie zu zählen
- Neue Erfolge für den Bot-Turm: 3, 6 und alle 10 Stufen geschafft sowie alle 30 Sterne

## [2.84.1] - 2026-10-18

### Fixed
- Hintergrundmusik deutlich lauter: „Leise“ war am Handy kaum zu hören, selbst
  „Laut“ blieb sehr zurückhaltend.

## [2.84.0] - 2026-10-18

### Added
- Hintergrundmusik: drei eigens für Pik Dame komponierte Stücke – Kaffeehaus,
  Lounge-Bossa und Kätzchen. Standardmäßig leise und im Wechsel; unter
  Einstellungen › Musik wählst du Lautstärke und Stück oder schaltest sie ab,
  im Spiel auch über das Zahnrad.
- Die Musik beginnt erst nach dem ersten Tippen, pausiert im Hintergrund und
  lädt jedes Stück nur einmal. Wer die Soundeffekte schon ausgeschaltet hat
  oder am Handy Daten spart, startet ohne Musik.

### Changed
- „Sound & Vibration“ heißt jetzt „Soundeffekte & Vibration“: Effekte und Musik
  stellst du getrennt ein, die Musik steht direkt darunter.

## [2.83.0] - 2026-10-18

### Changed
- Lieblingsabzeichen sind im Erfolge-Schrank mit einem Stern markiert und stehen
  oben in einer eigenen Leiste. Dort lassen sie sich mit × entfernen – auch wenn
  ein Abzeichen inzwischen eine neue Stufe erreicht und dabei Name und Symbol
  gewechselt hat.
- Jahresrückblick: Der Abmeldelink in der Mail fragt jetzt noch einmal nach, erst der Knopf
  „Abbestellen“ meldet ab. So können automatische Link-Prüfer in Postfächern niemanden mehr
  versehentlich abmelden. Der Abbestellen-Knopf deines Mailprogramms wirkt weiter mit einem Klick.
- Lieblingsgegner und Stammtisch-Name im Jahresrückblick siehst nur du: Sie erscheinen, wenn du
  mit dem Konto zu deinem Namen angemeldet bist. Alle anderen sehen deinen Rückblick ohne diese
  beiden Karten.
- Beim Einschalten der Jahresrückblick-Mail wird jetzt auch die Fassung des Einwilligungstexts
  gespeichert, die du dabei gesehen hast.

## [2.82.0] - 2026-10-18

### Added
- Saison-Podest mit Feuerwerk: Wer eine Saison auf Platz 1–3 beendet, sieht beim
  einmaligen Saison-Hinweis zusätzlich das Feuerwerk aus dem Siegesjubel – hinter
  der Überschrift des Startbildschirms, bei „Bewegung reduzieren“ als ruhiges Bild.

## [2.81.0] - 2026-10-18

### Changed
- Beim Registrieren übernommene Gast-Erfahrung zählt nur noch für Stufe und
  Gesamt-EP, nicht mehr für die laufende Saison: Aufs Saison-Podest kommt man
  nur mit Partien, die mit dem Konto gespielt wurden.
- Die Saison-Rangliste vergibt Medaillen nach Platz: Bei Punktgleichstand teilen
  sich die Spieler die Medaille, wie beim Saison-Finale.

## [2.80.0] - 2026-10-18

### Added
- „Dein Pik-Dame-Jahr“: Im Dezember zeigt die Katze unter „Heute“ deinen Jahresrückblick
  in Karten zum Durchtippen oder Wischen – Partien und Siege, Lieblingsgegner, gerettete
  Pik Damen, beste Runde, Siegquote gegen jede Bot-Stufe, längste Serie und dein Stammtisch.
  Was es nicht gibt, wird weggelassen statt geschätzt.
- Den Rückblick kannst du als Bild teilen oder speichern – nur mit deinen eigenen Zahlen,
  ohne Namen anderer.
- Jahresrückblick per E-Mail: im Konto einschaltbar (standardmäßig aus), kommt einmal im
  Jahr am 27. Dezember und lässt sich in jeder Mail mit einem Klick abbestellen.

## [2.79.0] - 2026-10-17

### Added
- Siegesjubel: In den Einstellungen wählst du mit deinem Konto, wie dein Sieg gefeiert wird – Katzen-Konfetti ab Stufe 10, Feuerwerk ab Stufe 20, Kartenfächer ab Stufe 35 und die Goldene Pik Dame ab Stufe 50. Gewinnst du eine Runde oder die Partie, sehen alle am Tisch deinen Jubel oben im Ergebnisblatt; er verdeckt nichts und ist nach wenigen Sekunden vorbei. Mit „Bewegung reduzieren“ erscheint ein ruhiges Standbild.

## [2.78.0] - 2026-10-17

### Added
- Saison-Finale: Am Monatsende wird die Saison-Rangliste einmal festgeschrieben.
  Platz 1–3 bekommen Gold, Silber und Bronze, Platz 4–10 ein Top-10-Abzeichen,
  alle anderen mit mindestens 3 Partien ein Teilnahme-Andenken – dauerhaft und
  mit dem Namen der Saison (z. B. „Oktober 2026 · Platz 2“).
- Beim nächsten Start nennt ein kurzer Hinweis einmalig dein Ergebnis; die
  Rangliste zeigt „Letzte Saison: Platz …“, die Erfolge zeigen die Saison-Abzeichen.

## [2.77.0] - 2026-10-17

### Added
- Stammtische sammeln jetzt gemeinsam Punkte und steigen in Stufen auf – jede Partie am Stammtisch zählt, mit mehreren Menschen am Tisch etwas mehr.
- Jeder Stammtisch hat ein Wochenziel von 5 Partien (Montag bis Sonntag) mit Fortschrittsbalken; geschaffte Wochen werden gezählt, mehrere in Folge als Serie. Zu sehen in der Stammtisch-Bilanz und in der Spiel-Lobby, ein erreichtes Ziel oder eine neue Stufe meldet sich nach der Partie.

## [2.76.0] - 2026-10-17

### Added
- Sterne für das Tagesrätsel: Im ersten Versuch gibt es 3 Sterne, mit jedem weiteren Versuch weniger. Vor dem Prüfen zeigt das Rätsel, wie viele noch möglich sind, und die Kachel „Heute“ zeigt die Sterne des Tages.
- Wer an mehreren Tagen hintereinander perfekt löst, sieht seine Serie. Im Archiv stehen die Sterne, die man am Tag selbst geholt hat.
- Neue Erfolgsreihe für Rätsel mit 3 Sternen: Sternstunde (10), Sternensammler (30) und Rätsel-Ass (100).

## [2.75.0] - 2026-10-17

### Changed
- Der erste Schritt im Tutorial erklärt jetzt, warum die passende 7♥ auf der Ablage liegen bleiben sollte: Sie würde die drei Fünfen kosten. Gezogen wird vom Stapel.

## [2.74.0] - 2026-10-17

### Changed
- Das Tutorial zeigt gleich im ersten Zug, wie man eine passende Karte von der Ablage nimmt und sofort auslegt, statt vom Stapel ziehen zu lassen.
- Bis zum Ausmachen markiert das Tutorial in jedem Zug einen nächsten Schritt: anlegen, auslegen oder eine Karte abwerfen.

### Fixed
- Der Tutorial-Hinweis zum Joker-Tausch sagte, der Joker komme auf die Hand – er scheidet aber aus dem Spiel aus.

## [2.73.0] - 2026-10-17

### Changed
- Die Stammtisch-Chips auf dem Startbildschirm zeigen jetzt, wer führt, statt „Serie 2:1“. Ein Tipp öffnet die Bilanz mit Tabelle, laufender Best-of-3-Serie und Direktvergleich, „Platz nehmen“ führt an den Tisch.

## [2.72.0] - 2026-10-17

### Added
- Am Ende des Tutorials führt „Zum Hauptmenü“ direkt zurück zum Startbildschirm.

## [2.71.0] - 2026-10-17

### Added
- Die Lobby merkt sich deine Wahl: Bot-Stärke und Hausregeln (Hand aus doppelt, über 1000, Zug-Timer, Bot-Tempo), die du als Gastgeber zuletzt eingestellt hast, gelten für deinen nächsten neuen Tisch – auch für einen neuen Stammtisch-Abend. Gespeichert wird auf diesem Gerät; ohne gespeicherte Wahl startet der Tisch wie bisher auf „Mittel“. Die Tages-Challenge bleibt unverändert.
- Studio-Logo: neue Wahl „Bei jedem Start“ – das Logo läuft bei jedem Öffnen der App, auch nach dem Neuladen. „Nur beim ersten Start“ (Standard) zeigt es einmal auf diesem Gerät, „Aus“ nie. Mit „Bewegung reduzieren“ läuft die ruhige Fassung.

### Fixed
- Die Kartenrücken-Auswahl lässt sich wieder durchscrollen: Bei zwölf Rücken war das Fenster höher als der Bildschirm und unten abgeschnitten. Quer liegen alle Rücken in zwei Reihen nebeneinander, am Desktop in drei.
- Die Studio-Logo-Einstellung wirkte scheinbar nicht: „Voll“ spielte das Logo nur einmal pro Browser-Sitzung ab, ein Neuladen zählte nicht. Wer „Voll“ gewählt hatte, bekommt jetzt „Bei jedem Start“.

## [2.70.0] - 2026-10-17

### Fixed
- Wer einem laufenden Spiel beitritt, übernimmt den Platz eines Bots jetzt mit dessen Karten, Auslagen und Punkten – vorher verschwanden die Karten des Bots, und man saß mitten in der Runde ohne Hand da
- Das gilt auch für den Platz von jemandem, der das Spiel verlassen hat: Wer neu dazukommt, spielt ihn mit allem weiter, und die Partie zählt für ihn ganz normal
- Tages-Challenge und Tutorial bleiben Einzelspiele: Über den Code kann dort niemand mehr dazukommen

## [2.69.0] - 2026-10-17

### Changed
- Neues Tutorial: Ein Coach-Kärtchen führt dich durch die erste Runde – mit Schrittzähler, „Weiter“ und „Überspringen“. Im Hochformat sitzt es über deiner Hand, im Querformat und am Computer als Karte in der Ecke; Dialoge verdeckt es nie.
- Die Lektionen kommen in fester Reihenfolge und nennen die Karten, die du wirklich auf der Hand hast: erster Satz, Pik Dame, Joker, Abwerfen, Anlegen, Ausmachen. Markierte Karten heben sich ab, der Rest der Hand tritt zurück.
- Der Joker wird jetzt wirklich vorgeführt: Du legst ihn selbst aus und siehst, welche Karte er spielt.
- Während des Tutorials spricht nur das Kärtchen: keine Tipps, Rundensprüche, Bot-Sprüche oder Bot-Emotes. Lehnt der Tisch einen Zug ab, erklärt das Kärtchen die Regel dahinter; richtige Züge bestätigt es kurz (mit Vibration, wo das Gerät sie kann).
- Die Bots spielen im Tutorial gemütlich und ohne Zugzeit.
- Das Tutorial endet mit der Wertung der ersten Runde: „Tutorial geschafft“ zeigt, was du jetzt kannst, und bietet „Gegen Bots spielen“, „Freunde einladen“ oder „Weiterspielen“ an.
- Hinweise gibt es nur noch in Tutorial-Partien, nie mehr in normalen Spielen. „Überspringen“ fragt mit zwei Taps nach, im Spielmenü holst du die Hinweise zurück, und der Tutorial-Knopf setzt angefangenen Fortschritt nicht mehr stillschweigend zurück.
- Ohne eigenen Namen heißt du im Tutorial „Neuling“ statt „Spieler123“.

### Fixed
- Tutorial: Die Pik-Dame-Lektionen konnten übersprungen werden, und nach dem Aufnehmen der Ablage schlug das Tutorial Züge vor, die der Tisch ablehnt.

## [2.68.0] - 2026-10-17

### Changed
- Die Bot-Stärke zeigt jetzt Pik statt Signalbalken: drei Plätze, ein bis drei davon gefüllt (Leicht, Mittel, Schwer), Zen hat drei Pik mit Krone – in den Hausregeln, an den Sitzen der Spiel-Lobby, im Stärke-Dialog und am Bot-Abzeichen im Spiel
- Im Spiel zeigt das Bot-Abzeichen nur noch das Pik-Symbol, auch wenn die Bots unterschiedlich stark sind; die Stufe steht im Tooltip
- Gesperrte Hausregeln (für Gäste) sind etwas kräftiger und bleiben auch im hellen Küchen-Theme gut lesbar

## [2.67.1] - 2026-10-17

### Fixed
- Das Impressum zeigt Anbieter und Kontakt wieder an – die Sicherheitsrichtlinie der Seite hatte das Skript blockiert, das beides einblendet.

## [2.67.0] - 2026-10-17

### Changed
- Immer nur ein Spiel gleichzeitig: Läuft auf deinem Gerät noch eine Partie, ist „Weiterspielen“ der Hauptknopf auf dem Startbildschirm. Neues Spiel, Beitreten, Stammtisch und Tutorial fragen dann zuerst, ob du das laufende Spiel aufgeben willst – bestätigt mit zwei Taps.
- Aufgeben vom Startbildschirm: Sitzt du allein mit Bots am Tisch, endet die Partie ohne Wertung. Spielen noch andere Menschen mit, übernimmt ein Bot deinen Platz bis zum Ende; du kannst nicht zurück, und für dich wird die Partie nicht gewertet. In der Lobby wird dein Platz einfach frei.
- Tages-Challenge und Tagesrätsel bleiben davon unberührt; ein offenes Tutorial wird beim nächsten Spiel still beendet.
- „Zum Startbildschirm?“ sagt jetzt dazu, dass das Spiel offen bleibt und ein neues erst nach dem Aufgeben geht.

### Added
- Mitspieler, die das Spiel aufgegeben haben, tragen am Tisch den Hinweis „hat verlassen“.

### Fixed
- Der Dialog „Zum Startbildschirm?“ war auf Englisch nicht übersetzt.
- Im Tutorial und in der Tages-Challenge versprach „Zum Startbildschirm?“ eine Bot-Übernahme, die es dort nicht gibt – jetzt steht da, wie lange das Spiel auf dich wartet. Ein offenes Tutorial heißt auf dem Startbildschirm „Tutorial fortsetzen“.

## [2.66.0] - 2026-10-17

### Added
- Feiertage auf dem Startbildschirm, für alle Spieler: An Halloween, Nikolaus, Weihnachten (24.–26.12.), Silvester, Neujahr und Ostern (Sonntag und Montag) wird der Start festlich – mit Gruß, kleinen Überraschungen und passendem Himmel (Fledermäuse, Sterne zum Schnee, Feuerwerk statt Schnee, Blüten)
- Ein Feiertags-Emote für diesen Tag: 🎅 am Nikolaus, 🎄 an Weihnachten, 🐣 an Ostern; an Halloween und Silvester bleiben 🎃 und 🎆
- Der Tag richtet sich nach deutscher Zeit und wechselt um Mitternacht von selbst, auch wenn die App offen bleibt; mit „Bewegung reduzieren“ bleiben Gruß und Deko, die Animationen entfallen

## [2.65.0] - 2026-10-17

### Added
- Kleine Überraschung für besondere Tage

## [2.64.0] - 2026-10-17

### Changed
- Am PC wachsen die Karten mit dem Fenster: Hand, Auslagen und Stapel nutzen große Bildschirme aus, statt in Handygröße unter einem leeren Streifen zu liegen. „Groß“ und „Sehr groß“ bleiben auf jedem Monitor größer als „Normal“
- Eigene Schrift für Logo, Überschriften und Punktzahlen (Rubik, liegt direkt auf unserem Server – kein fremder Dienst)
- Ruhigere Beschriftungen: Abschnittstitel wie „Heute“, „Hausregeln“ oder „Auslagen von …“ stehen in normaler Schreibweise statt in gesperrten Großbuchstaben
- Startbildschirm aufgeräumt: „Sprache“ und „Was ist neu?“ (mit der Versionsnummer) sind unter „Mehr“ zu finden, die Symbolleiste hat vier breitere Einträge
- Impressum und GitHub-Link sind größere Tippziele, der Einführungstext klappt mit demselben Pfeil auf wie der Rest der App

## [2.63.0] - 2026-10-17

### Changed
- Aufgeräumtere Auslagen: Die Kombinationen stehen ohne eigenen Rahmen nebeneinander, nur noch mit Abstand getrennt. Das wirkt leichter und spart Platz; im Querformat passen oft mehr Auslagen ohne Scrollen. Passt eine ausgewählte Karte an, leuchtet die ganze Kombination grün auf
- Dialoge erscheinen am Handy im Hochformat als Blatt am unteren Rand, gut mit dem Daumen erreichbar. Dialoge mit Schließen- oder Abbrechen-Knopf lassen sich mit einem Wisch nach unten schließen (wirkt genau wie der Knopf); Rundenende, Pause und Abheben bleiben offen, bis du dort weitermachst. Querformat und Desktop bleiben unverändert
- Die „Aufschlüsselung“ im Rundenende öffnet mit demselben Pfeil wie „Mehr“

### Fixed
- Der grüne Anlege-Hinweis pulsiert nicht mehr weiter, während die App im Hintergrund ist (schont den Akku)

## [2.62.0] - 2026-10-17

### Added
- **Zugschritte oben in der Leiste:** Statt „Du bist am Zug (Karte ziehen)“ zeigt die Kopfleiste die drei Schritte **Ziehen · Legen · Abwerfen**, der aktuelle ist hervorgehoben, ein erledigter wird zum Haken. Hat man die oberste Ablagekarte genommen, bleibt „Abwerfen“ grau, bis sie gelegt ist. Ist jemand anderes dran, steht dort „Horst ist dran“ mit seinem Avatar, am Rundenende „Runde vorbei“. Die Zeile bricht am Handy nicht mehr um und ist jetzt auch auf Englisch übersetzt
- **Neue Spielhilfe „Hinweis bei wenigen Karten“** (Standard: aus): Markiert Mitspieler mit „Letzte Karte!“ oder „Noch 2 Karten!“ und einem roten Rahmen. Einschalten unter Mehr › Spielhilfen oder im Spiel über das Zahnrad

### Changed
- **Hausregeln ohne Ausklapplisten:** Zug-Timer, Bot-Tempo und Bot-Stärke wählt man jetzt mit großen Knöpfen nebeneinander, wie die Spieleranzahl. Die Bot-Stärke zeigt ihre Balken. Haben die Bots verschiedene Stufen, ist kein Knopf aktiv und ein Hinweis erklärt es
- **Schalter statt Kästchen** bei „Hand aus zählt doppelt“ und „Über 1000 Punkte“, die ganze Zeile ist antippbar. Die beiden Texte werden jetzt auch auf Englisch übersetzt
- **„Sound & Vibration“ steht jetzt unter Mehr** statt bei den Hausregeln: Es gilt nur für das eigene Gerät, nicht für den Tisch
- **Ein Name pro Bot-Stärke:** Leicht, Mittel, Schwer und Zen heißen jetzt überall gleich, auch in der Auswahl am Bot und im Spielverlauf (vorher „Anfänger“, „Fortgeschritten“, „Profi“, „Zen-Meister“)
- **Mitspieler-Kärtchen aufgeräumt:** Kartenzahl mit Karten-Symbol statt „Kt“, die Punkte stehen rechts über dem Fortschrittsbalken. Die Bot-Stärke steht nur noch dabei, wenn die Bots verschieden stark sind. Der Organisator behält ein kleines Balken-Symbol, um einen Bot umzustellen. Auch die eigene Kartenzahl unten zeigt das Karten-Symbol

## [2.61.1] - 2026-10-17

### Changed
- Kleiner Feinschliff am Startbildschirm

## [2.61.0] - 2026-10-17

### Added
- **Vier Bot-Stärken, die halten, was sie versprechen:** Leicht, Mittel, Schwer und Zen. Jede Stufe schlägt die darunter deutlich – gemessen in jeweils 3000 Partien. Neu ist **Schwer**: Diese Bots zählen die Karten mit. Zen spielt mit dem trainierten Netz. Bisher waren Mittel und Zen gleich stark, es gab praktisch nur „Anfänger“ und „sehr stark“
- **Bot-Stärke in der Spiel-Lobby:** Unter den Hausregeln stellt der Organisator alle Bots auf einmal ein, wie das Bot-Tempo. Einzelne Bots lassen sich weiter an ihrer Stufe umstellen. Die Auswahl zeigt die Stärke als Balken
- **Neue Tagesrätsel im Wochentakt:** Montags und donnerstags „Beste Auslage“ wie bisher, dienstags, freitags und sonntags **„Ausmachen“** (alle Karten bis auf eine auslegen) und mittwochs und samstags **„Bester Zug“** (so viele Punkte wie möglich in einem Zug, auch in mehreren Auslagen). Zum Wochenende hin werden sie schwerer. Ausgelegte Gruppen tippt man zum Zurücknehmen einfach an
- **Rätsel-Archiv:** Mit den Pfeilen im Tagesrätsel lassen sich alle früheren Rätsel nachspielen – ohne EP und ohne dass etwas gespeichert wird
- **Ergebnis teilen:** Nach der Tages-Challenge und nach dem Tagesrätsel gibt es „Ergebnis teilen“, zum Beispiel „Platz 3 von 12 · 1120 Punkte · ♠Q nie erwischt“ oder „Gelöst im 2. Versuch 🟥🟩“. Am Handy öffnet sich das Teilen-Menü, sonst wird der Text kopiert

### Changed
- **Neue Tische starten mit mittleren Bots** statt mit Zen. Auch das Tutorial spielt gegen die mittlere Stufe, ohne Netz
- **Eingeladene Mitspieler sitzen verteilt:** Wer per Code oder Link an einen Tisch kommt, bekommt den freien Platz, der am weitesten von den anderen Mitspielern entfernt ist. Zu zweit an vier Plätzen heißt das Spieler, Bot, Spieler, Bot, zu dritt Spieler, Bot, Spieler. Bisher saß man direkt hinter dem Gastgeber. Umsetzen kann der Organisator wie gewohnt
- **Die Bots spielen nach den aktuellen Regeln:** Sie hielten bisher Karten zurück, die an fremde Auslagen gepasst hätten – in der Annahme, der Nächste dürfe damit den Ablagestapel nehmen. Das erlaubt nur eine neue Kombination mit Handkarten, nie das Anlegen. Ohne diesen Irrtum gewinnen die Bots rund 70 % der Vergleichspartien. Das betrifft auch die Tages-Challenge: Ihre Bots sind dadurch stärker als gestern, bleiben aber klar unter Zen
- **Querformat am Handy: alle Auslagen auf einen Blick.** Die Auslagen aller Spieler stehen nebeneinander, mit dem Namen als Überschrift. Bisher sah man ohne Scrollen nur die eigenen
- **Tagesrätsel kompakter:** kleinere Karten, die Hand sortiert wie am Tisch. Im Querformat stehen die Karten links und die Knöpfe rechts
- Knöpfe in Dialogen sind jetzt mindestens 44 px hoch (vorher 43 px)

## [2.60.1] - 2026-10-16

### Changed
- **Tages-Challenge: ein Versuch pro Tag, Punkt.** Die Übungspartien aus 2.60.0 sind wieder weg: Nach deiner Partie gibt es kein „Noch mal üben“ mehr, der Knopf führt ins Hauptmenü. Die Challenge-Kachel zeigt danach nur noch Bestenliste und dein Ergebnis, ein Start ist erst morgen wieder möglich. Wer aufgibt, hat den Versuch trotzdem verbraucht

## [2.60.0] - 2026-10-16

### Added
- **Nur der erste Versuch zählt:** In der Tages-Challenge kommt nur deine erste begonnene Partie des Tages in die Bestenliste. Danach kannst du dasselbe Deck beliebig oft üben – Übungspartien sagen das beim Start und im Ergebnis, daneben steht dein gewertetes Ergebnis. Wer aufgibt, hat den Versuch verbraucht; geht eine Partie durch einen Server-Neustart verloren, gibt es einen neuen
- **Damen-Magnet des Tages:** Wer im gewerteten Versuch am häufigsten mit der Pik Dame auf der Hand erwischt wird, steht als Damen-Magnet an der Bestenliste und bekommt nach Tagesende ein seltenes Abzeichen, das es nur so gibt
- **Bot-Sprüche:** Bots sagen in besonderen Momenten ab und zu einen kurzen Satz – nach einem Rundensieg, bei „Hand aus“, wenn sie mit der Pik Dame erwischt werden oder sie auslegen, oder wenn sie einen dicken Ablagestapel aufnehmen. Abschaltbar in den Einstellungen unter „Bot-Sprüche“

### Changed
- **Tages-Challenge entspannter:** Die Bots dort sind jetzt spürbar leichter zu schlagen – die tägliche Partie soll Spaß machen. Weiterhin bekommen alle dasselbe Deck und dieselben Gegner, die Bestenliste bleibt vergleichbar
- **Keine Bot-Stufe mehr in der Challenge:** Sie steht weder am Bot noch im Erklär-Fenster noch bei Challenge-Partien unter „Meine Partien“
- Nach einer Challenge-Partie heißt der Knopf „Noch mal üben“. Übungspartien zählen nicht für die Abzeichen „Herausforderer“ und „Challenge-Profi“ – gezählt wird ein gewerteter Versuch pro Tag
- Abhängigkeiten aktualisiert: jsdom 30.1.2→30.1.3 (Test-Abhängigkeit; der CI-Job `dependency-check` war seit dem Erscheinen der Version für jeden PR rot)

## [2.59.0] - 2026-10-09

### Changed
- Bei einer Revanche gibt der Gewinner der letzten Partie – so haben die anderen die Chance auf einen Glücksgriff beim Abheben. Der Organisator kann den Geber weiterhin ändern.
- Am Stammtisch gilt das auch für einen neuen Abend: Wer die letzte Partie gewonnen hat, gibt die erste Runde.
- Spielregeln ergänzt: Der Gewinner gibt die Revanche.

## [2.58.2] - 2026-10-08

### Changed
- Beta-Vorschau unter `beta.play.pikdame.online`

## [2.58.1] - 2026-10-08

### Changed
- **Beta-Vorschau läuft hinter dem gemeinsamen Caddy ihres Servers**: Die Vorschau für Pull Requests bekommt TLS und CrowdSec-Schutz wie die Produktion vom geteilten Caddy-Stack. Das eigene Beta-Proxy-Image entfällt, jeder Beta-Lauf baut nur noch das Spiel

## [2.58.0] - 2026-10-08

### Changed
- **Server läuft hinter dem gemeinsamen Caddy des Hosts**: TLS, CrowdSec-Schutz, Web-Firewall und automatische Updates übernimmt jetzt ein für alle Seiten des Servers geteilter Caddy. Der Pik-Dame-Stack enthält nur noch Spiel, Datenbank und Mail-Weiterleitung. Laufende Partien überstehen ein Neuladen des Proxys
- **Sicherheitsrichtlinien kommen vom Spiel selbst**: Die Content-Security-Policy und die übrigen Schutz-Kopfzeilen sendet der Spielserver. Sie passen dadurch immer genau zur ausgelieferten Version

### Removed
- Eigener Caddy, eigenes CrowdSec und eigener Watchtower im Produktions-Stack (Umstieg: docs/admin/shared-caddy.md)

## [2.57.5] - 2026-10-07

### Fixed
- **Eigene Punkte nicht mehr unter den Karten versteckt**: Auf großen iPhones (z. B. Pro Max) lag die Punkteanzeige unten rechts unter der letzten Handkarte. Die eigenen Punkte stehen jetzt in der Zeile über der Hand, im selben Format wie bei den Mitspielern („15 Kt · 115 Pkt · R2“); der Fortschritt bis 1000 läuft als dünne Linie an der Oberkante der Hand. Die Hand bekommt dadurch etwas mehr Platz. Ein negativer Stand bleibt am Minuszeichen erkennbar und ist rot
- **Fortschrittsbalken im hellen Küchen-Theme sichtbar**: Die leere Spur der Punktebalken war im hellen Theme weiß auf hell und kaum zu sehen

## [2.57.4] - 2026-10-07

### Fixed
- **Angemeldete Spieler wurden nach einem Verbindungsabbruch abgewiesen**: Beim automatischen Wiedereintritt (Handy gesperrt, App im Hintergrund, Seite neu geladen) schickte die App die Anmeldung nicht mit. Wer mit Konto spielte, sah dann nur „Dieser Name gehört zu einem registrierten Konto - bitte zuerst anmelden“, auch nach Ab- und wieder Anmelden

## [2.57.3] - 2026-10-06

### Fixed
- **Keine Tastatur mehr beim App-Start**: Auf manchen iPhones sprang die installierte App beim Öffnen ohne Berührung ins Feld „Spiel-Code“ und öffnete die Tastatur. Die Felder für Code und Namen bekommen den Fokus jetzt nur noch durch einen echten Tipp

## [2.57.2] - 2026-10-06

### Changed
- **Aufgeräumte Fußzeile auf der Startseite**: Die fünf Links zu den Themenseiten (Rommé-Regeln, Pik-Dame-Regel, Zu zweit spielen, Strategie, Pik Dame oder Hearts?) stehen nicht mehr unter den Werkzeugen, sondern nur noch im aufklappbaren Einsteiger-Text ganz unten. Übrig bleiben Impressum, Version und GitHub

## [2.57.1] - 2026-10-06

### Fixed
- **Größere Tippflächen**: Die Reiter „Ergebnis/Statistik“ und „Übersicht/Meine Partien“ sowie „Aufschlüsselung“ am Rundenende reagieren jetzt auf mindestens 44 px Höhe, ohne größer auszusehen. Die Zeile „Tagesaufgaben“ ist 44 px hoch. Vorher waren es 28–36 px, am Handy leicht daneben getippt

## [2.57.0] - 2026-10-06

### Changed
- **Startseite: neuer Bereich „Heute“**: Tagesrätsel und Challenge stehen dort als eigene Kacheln mit ihrem Stand von heute (Rätsel „Neu“ / „2 Versuche“ / „Gelöst“, Challenge „Noch offen“ / „Platz 3 · 1120 Pkt“ / „Läuft · fortsetzen“); Offenes ist mit einem Punkt markiert. Die Tagesaufgaben stehen als aufklappbare Zeile darunter. Der Bereich steht direkt unter „Spiel beitreten“, vor Tutorial und Stammtisch
- **Tutorial und Stammtisch als zwei breite Knöpfe**, mit etwas Abstand zur Zeile „Spiel beitreten“: „Stammtisch“ wird nicht mehr abgeschnitten. Beigetretene Stammtische stehen als eigene Zeilen mit Name, Serienstand und Pfeil darunter, ohne Emoji
- **Name nur noch einmal sichtbar**: Der Konto-Knopf heißt nach dem Anmelden weiter „Konto“ und zeigt einen Haken; der Name steht nur am Chip oben, dort mit einem Schild-Symbol statt des Stifts (mit Konto ist er nicht änderbar)
- **„Meine Partien“ ausführlicher**: oben Partien, Siege und Durchschnitt; jede Partie mit Platz, Datum („Heute, 21:00“), Dauer, Runden, Gegnern mit Bot-Stufe, Challenge- bzw. Stammtisch-Marke und kleinen Balken für alle Endstände. Ein Tipp öffnet den Punkteverlauf der Partie und die Endstände. Gruppiert nach „Letzte 7 Tage“ und „Früher“

### Fixed
- **Sicherheitswarnung in einer Testabhängigkeit behoben**: `source-map-js` (über jsdom, nur für die Tests) auf 1.2.2 angehoben; die CI-Sicherheitsprüfung war dadurch rot. Das Spiel selbst war nicht betroffen

## [2.56.0] - 2026-10-05

### Changed
- **Spielende zeigt die Rangliste zuerst**: Platzziffern, der Endstand steht groß, die letzte Runde klein daneben. „Mehr“ klappt nicht mehr von selbst auf (es schob die Hälfte der Spieler aus dem Bild); das Hauptmenü ist ein eigener Knopf neben „Rematch“
- **Dein Ergebnis am Spielende**: eine Zeile mit Platz, gewonnener Erfahrung und deiner Bilanz (Siege/Partien); der Punkteverlauf steht jetzt direkt im Ergebnis. Züge, Runden und der „Damen-Magnet“ stehen als „Partie in Zahlen“ zusammen; die Aufschlüsselung der letzten Runde entfällt am Spielende
- **Rundenende kompakter**: Der Rundensieger steht in einer Zeile statt drei. Die Balken zeigen jetzt in der Spielerfarbe den alten Stand, hell (Plus) oder rot schraffiert (Minus) die Bewegung dieser Runde und am Rundenende eine Marke bei 1000. Am Spielende entfällt die Marke, dort zeigen die Balken nur die Abstände der Spieler zueinander
- **Sortier-Umschalter im Querformat** („Punkte | Reihenfolge“) sitzt neben den Reitern statt eine eigene Zeile zu belegen, damit alle vier Spieler ohne Scrollen sichtbar bleiben. Die Platzziffern am Spielende bleiben auch in der Sitzreihenfolge der echte Platz
- **Rundenstatistik lesbarer**: Zahlen rechtsbündig, keine doppelten Pfeile; ausgelegte Pik Damen und Joker stehen als kleine Marke am Namen statt in fast immer leeren Spalten
- **Punkteverlauf**: runde Achsenwerte (0/250/…/1000), gestrichelte Ziellinie bei 1000, Namen und Stand direkt am Linienende statt Legende, die eigene Linie hervorgehoben. Spielerfarben unterscheiden sich von der Auswahlfarbe und sind auch bei Farbsehschwäche trennbar
- **Startseite**: Stufe und Tagesserie stehen am Namen: Erfahrungsring um den Avatar mit der Stufen-Zahl und daneben die Flamme mit der Serie (gefüllt, wenn heute schon gespielt wurde; als Umriss, solange heute noch offen ist). Ein Tipp darauf öffnet „Dein Fortschritt“: Stufe, Titel, Erfahrungsbalken, nächste Belohnung, die Tagesserie mit Rekord und Joker-Tag, wie man Erfahrung bekommt und die Titel-Leiter; auch die Stufen-Kachel in der Statistik öffnet es. Ein Tipp auf den Namen ändert ihn wie bisher. Die Tagesaufgaben zeigen nur noch Aufgaben; sie haben eigene Symbole statt Emoji
- **Statistik neu geordnet** („Übersicht“): zuerst du (Siegquote, Partien, beste Partie, Stufe und der Verlauf der letzten 10 Partien), dann die drei nächsten Erfolge („Alle anzeigen“ klappt die Galerie auf), dann die Bestenliste als kompakte Tabelle mit deiner Zeile markiert, zuletzt die Server-Zahlen mit einer Pointe
## [2.55.0] - 2026-10-05

### Added
- **Sortierung der Ergebnis-Übersicht wählbar** (#322): Am Rundenende und bei Spielende gibt es den Umschalter „Punkte | Reihenfolge“. „Punkte“ ist wie bisher (Rundenergebnis, bei Spielende Gesamtstand), „Reihenfolge“ zeigt die Spieler in der Sitzreihenfolge am Tisch. Die Wahl merkt sich jedes Gerät

## [2.54.0] - 2026-10-05

### Changed
- **Beta-Vorschau läuft auf einem eigenen Server** statt neben der Produktion: Code aus Pull Requests kommt nicht mehr auf den Produktionsserver. Die Beta hat einen eigenen Proxy, der bei jedem Push mitgebaut wird. Ändert ein Pull Request das Start-Skript der Seite, läuft es auf der Beta jetzt sofort (vorher erst nach dem Release blockiert). Empfohlen ist ein eigener Mail-Zugang für die Beta. Die Produktion enthält keine Beta-Teile mehr. Umzug und Einrichtung: Doku „Beta preview“

## [2.53.0] - 2026-10-05

### Added
- **Lieblingsabzeichen** (#317): Wer mit Konto angemeldet ist, kann bis zu drei verdiente Abzeichen auswählen (Stern-Knopf in der Abzeichen-Ansicht). Sie stehen neben dem Namen in der Statistik und in der Sitzordnung vor dem Spiel, in der gewählten Reihenfolge; eine Abzeichen-Familie zeigt immer ihre höchste erreichte Stufe. Ohne Konto gibt es die Auswahl nicht, ein gelöschtes Konto verliert sie

### Changed
- **Sitzordnung zeigt keinen Stufen-Titel mehr** (#317): Neben dem Namen stehen nur noch die selbst gewählten Lieblingsabzeichen. Den Titel gibt es weiter in der Statistik

## [2.52.0] - 2026-10-05

### Added
- **Willkommen zurück** (#316): Die erste beendete Partie nach mindestens 7 Tagen Pause bringt doppelte Erfahrung (auch für die Saison-Rangliste). Ein Hinweis nach der Partie sagt, warum. Gilt nur für diese eine Partie, nicht für Tagesaufgaben oder das Rätsel; ganz neue Spieler bekommen ihn nicht

## [2.51.0] - 2026-10-05

### Added
- **Level-up-Dialog** (#315): Wer eine Stufe aufsteigt, sieht kurz nach der Ergebnisübersicht (oder nach dem Tagesrätsel) einen eigenen Dialog: neue Stufe, neuer Titel, ein Balken, der die abgeschlossene Stufe auffüllt, was gerade freigeschaltet wurde und was als Nächstes kommt. Mit etwas Konfetti (aus bei „Bewegung reduzieren“). Funktioniert jetzt auch bei der ersten Partie einer Sitzung - der alte Hinweis kam dort nie

## [2.50.0] - 2026-10-05

### Added
- **Stufen-Titel** (#312): Kiebitz (1) → Mitspieler (3) → Kartenmischer (5) → Kartenhai (8) → Rommé-Fuchs (12) → Auslage-Ass (16) → Rommé-Profi (20) → Tischmeister (25) → Pik-Legende (30). Sichtbar in der Sitzordnung der Lobby und auf der Statistik-Karte
- **Mehr Belohnungen für höhere Stufen** (#313): Emotes 🤩 (Stufe 14), 🥳 (16) und 💪 (18), Kartenrücken „Smaragd“ (15), „Purpur“ (20) und „Legende“ (30) sowie die Tischfarbe „Bordeaux“ (25). Gesperrtes ist mit „ab Stufe …“ beschriftet
- **Saisonale Kartenrücken** (#314): „Kürbis“ lässt sich nur im Oktober freischalten, „Winterzauber“ nur im Dezember, „Weihnachten“ nur vom 24. bis 26. Dezember und „Ostern“ nur von Karfreitag bis Ostermontag - eine beendete Partie im Zeitraum genügt, danach bleibt der Rücken für immer

## [2.49.0] - 2026-10-05

### Added
- **Meine Stammtische** (#307): Das Stammtisch-Fenster listet alle Stammtische, die du gegründet hast oder an denen du gespielt hast, mit Code, Mitspielern und letzter Aktivität. Antippen setzt dich an den Tisch. Wer gegründet hat, kann den Stammtisch löschen (für alle, mit zweitem Tipp bestätigen), alle anderen können ihn verlassen. Ein laufender Tisch eines gelöschten Stammtischs spielt als normaler Tisch weiter

### Changed
- **Stammtisch gründen braucht ein Konto** (#307): Der Stammtisch gehört dem Konto, das ihn gegründet hat; nur so ist das Löschen sicher (ein Spielername allein ließe sich nachmachen). Mitspielen per Code geht weiter ohne Konto. Auf Servern ohne Benutzerkonten bleibt alles wie bisher. Bestehende Stammtische gehören dem, der sie gegründet hat
- **Ein Stammtisch startet erst mit mindestens 2 Spielern** (#301), auch bei der Revanche. Bis jemand per Code dazukommt, zeigt der Startknopf „Mindestens 2 Spieler nötig“; freie Plätze füllen wie gewohnt Bots. Normale Tische sind unverändert

## [2.48.0] - 2026-10-05

### Added
- **Erfolge erklären sich selbst** (#300): Antippen (Handy) oder Klicken (Desktop) auf ein Abzeichen zeigt direkt darunter, wie man es bekommt - auch für gesperrte. Bei Stufen-Abzeichen stehen alle Stufen mit Bedingung und Fortschritt untereinander. Am Desktop zeigt das Überfahren mit der Maus die Bedingung zusätzlich als Tooltip
- **19 neue Erfolge** (jetzt 47), auch zum Trösten: 💜 Tapferes Herz / Unverwüstlich / Herz aus Gold (10/50/100 Niederlagen), 😤 Rote Laterne (3× in Folge Letzter), 😡 Tiefpunkt (Endstand unter 0), 🥶 Kalte Dusche (beide Pik Damen in einer Runde erwischt), 🤹 Jokerkönig (4+ Joker in einer Runde), ⚡ Blitzstart („Hand aus“ in Runde 1), 😅 Knapp vorbei (unter 20 Punkte Rückstand), 🏔️ Erdrutschsieg (500+ Vorsprung), 🦉 Nachteule (Partie zwischen 0 und 4 Uhr beendet), 🍻 Stammtischbruder (10 Partien am Stammtisch), 🏁 Herausforderer / Challenge-Profi (7/30 Tages-Challenges), 🥇 Tagesbester (Platz 1 einer Tages-Challenge, vergeben bei der nächsten Partie), 🧩 Rätselfuchs / Rätselmeister (7/30 gelöste Tagesrätsel, sofort beim Lösen), 💎 Royal Flush (10-B-D-K-A einer Farbe ohne Joker), 👑 Pik Royal (dasselbe in Pik, mit der Pik Dame). Niederlagen zählen rückwirkend, die übrigen Zähler ab jetzt
- Die Erfolge-Galerie zeigt zuerst das Freigeschaltete (das neueste oben), dann das noch Offene (was am nächsten dran ist, zuerst; sonst alphabetisch)
- **Du vs. Top 5 in der Tages-Challenge** (#303): Im Challenge-Fenster lässt sich ein Diagramm aufklappen, das deine Punkte der letzten 14 Tage neben die der fünf besten anderen Spieler legt (nach Summe über die 14 Tage). Antippen zeigt die Punkte aller an diesem Tag, die Tabelle darunter nennt Namen und 14-Tage-Summe; Wischen zoomt, Doppeltipp setzt zurück. Standardmäßig zu, die Wahl wird gemerkt. Dafür hält der Server die Challenge-Ergebnisse jetzt 14 statt 7 Tage; die Bestenliste zeigt weiterhin 7 Tage

### Changed
- „Stammgast“ (100 Partien) heißt jetzt „Sitzfleisch“, „Dreifache Dame“ heißt „Huttrick“ 🎩 und zeigt keinen irreführenden Fortschritt mehr (es zählen nur die Pik Damen einer einzigen Partie)

## [2.47.5] - 2026-10-05

### Fixed
- **Tagesrätsel: „Prüfen“ ist nach dem Lösen wirklich aus** (#304). Ein deaktivierter Hauptknopf sah bisher genauso aus wie ein aktiver; jetzt ist er ausgegraut. Nach „Lösung zeigen“ bleibt das Rätsel auch nach dem Neuladen gesperrt (der Server merkt sich das), am nächsten Spieltag ist es wieder frei
- **Admin-Monitoring am Handy bedienbar** (#305): seitlich über ein Diagramm wischen zoomt in den Bereich, Doppeltipp setzt zurück, Antippen zeigt die Werte. Senkrechtes Wischen scrollt weiter die Seite
- **Speichersprung beim ersten Tageschallenge** (#306): Kein Leck - gemessen bleibt der Speicher nach etwa zehn Spielen mit den trainierten Bots stabil (~130 MB, JS-Speicher flach). Der Sprung war das einmalige Laden der Bot-Laufzeit (~40 MB) beim ersten Bot-Zug. Sie wird jetzt beim Serverstart geladen, so steckt der Betrag in der Grundlast. Das Admin-Monitoring zeigt zusätzlich den Speicher außerhalb von JavaScript („Nativ“), damit sich Laufzeit und echte Lecks unterscheiden lassen

### Changed
- Dialog-Ebenen haben eine feste Skala (#302): Pause und „Spiel aufgeben?“ liegen immer über allen anderen Dialogen, Meldungen und Effekten; ein Test verhindert neue Ebenen außerhalb der Skala

## [2.47.4] - 2026-10-05

### Fixed
- **„Spiel aufgeben“ fragt jetzt im Spiel nach** statt mit einem Browser-Dialog, den iOS ohne Hinweis unterdrücken kann - der Tipp blieb dann folgenlos. Der neue Dialog „Spiel aufgeben?“ erklärt wie bisher, dass alle aktiven Spieler zustimmen müssen, und gilt im Spielmenü wie in der Rundenübersicht. Ein Test verhindert künftig Browser-Dialoge im Client
- „Spiel aufgeben?“ und die Pause liegen jetzt immer ganz oben: Punkte-Einblendungen („+30“), Meldungen, fliegende Karten und Emotes überdeckten den Dialog vorher

## [2.47.3] - 2026-10-05

### Changed
- Projektregeln für KI-Assistenten (`CLAUDE.md`) gestrafft: gleiche Regeln in etwa halber Länge, damit weniger Kontext verbraucht wird. Neu: Version immer gegen den aktuellen `main` vergeben, Folge-Commits nie auf schon gemergte PR-Branches, Push danach gegen den Remote prüfen, nur eigene Dateien committen, keine nativen Browser-Dialoge (iOS unterdrückt sie still), Passkeys mit E-Mail als Benutzername

## [2.47.2] - 2026-10-05

### Fixed
- **Passkey entfernen tat am iPhone nichts:** Die Rückfrage war ein Browser-Dialog, den iOS ohne Hinweis unterdrücken kann - der Tipp auf „Entfernen“ blieb dann folgenlos. Jetzt bestätigt man mit einem zweiten Tipp: „Entfernen“ wird zu „Wirklich?“ (4 Sekunden), erst der zweite Tipp löscht. Gleiches gilt für „Passwort entfernen“
- Nach dem Anmelden blieb die Passkey-Vorschlagsanfrage im Namensfeld offen; sie wird jetzt beendet, damit sie spätere Passkey-Abfragen nicht blockiert
- Fehlermeldungen im Konto-Dialog (z. B. „letzter Anmeldeweg“) werden ins Bild gerollt, statt unten außer Sicht zu stehen

### Changed
- Die Anmeldewege zeigen beim Anlegedatum auch die Uhrzeit - zwei Passkeys vom selben Tag und Gerät sind so unterscheidbar

## [2.47.1] - 2026-10-05

### Changed
- **Passkeys tragen die E-Mail-Adresse als Benutzernamen:** Bitwarden, iCloud-Schlüsselbund & Co. legen den Passkey jetzt unter der E-Mail-Adresse ab, der Spielername erscheint als Anzeigename in der Passkey-Auswahl. Ein später gesetztes Passwort landet so im selben Eintrag. Bereits angelegte Passkeys ziehen bei der nächsten Anmeldung mit Passkey nach, wo der Browser das unterstützt (Safari ab iOS/macOS 26, Chrome ab 132); sonst bleibt der alte Name stehen, der Passkey funktioniert unverändert. Den Ordner wählt man im Passwort-Manager selbst - danach fragt beim Speichern eines Passkeys keiner

## [2.47.0] - 2026-10-05

### Added
- **Beta-Vorschau für Pull Requests:** Jeder Push auf einen Pull Request läuft wenige Minuten später auf `beta.pikdame.online` - zum Ausprobieren am iPhone vor dem Merge. Eigener Stack neben der Produktion (eigene Datenbank, eigene Volumes, engere Ressourcengrenzen, für Suchmaschinen gesperrt), gleiche Härtung, eigener Deploy-Schlüssel, der nur die Beta neu starten kann. Pull Requests aus Forks und von Dependabot werden nie ausgerollt. Einrichtung: Doku „Beta preview“

### Fixed
- Testsuite: Server-Tests warten vor dem Aufräumen auf das Prozessende - der Server schreibt beim Beenden seinen Snapshot, das Löschen schlug sonst sporadisch fehl und färbte die CI rot

## [2.46.1] - 2026-10-04

### Removed
- Der alte Registrier-Endpunkt `/api/register` (Konto mit Passwort in einem Schritt): Registriert wird nur noch E-Mail-zuerst, das Passwort ist danach eine der beiden Wahlmöglichkeiten. Bestehende Konten mit Passwort sind nicht betroffen

## [2.46.0] - 2026-10-05

### Added
- **Passkeys:** Anmelden mit Face ID, Touch ID, Android, Windows Hello oder einem Passwort-Manager (Bitwarden, 1Password …) - ganz ohne Passwort. Beim Anmelden schlägt das iPhone bzw. der Passwort-Manager den Passkey direkt im Namensfeld vor, alternativ „Mit Passkey anmelden“
- **Registrieren mit E-Mail zuerst:** Man gibt nur Name und E-Mail-Adresse ein. Die Mail enthält einen 6-stelligen Code für das offene Fenster (15 Minuten, 5 Versuche, „Neuen Code senden“) und einen Link. Beides bestätigt die Adresse und meldet direkt an; danach fragt der Dialog „Wie willst du dich künftig anmelden?“ - **Passkey anlegen** oder **Passwort festlegen**. So entsteht kein Anmeldeweg für eine unbestätigte Adresse, und mit dem Code landet der Passkey auf dem Gerät, auf dem man sich registriert. Am iPhone schlägt die Tastatur den Code aus der Mail vor
- **Anmeldewege verwalten:** Im Konto-Bereich stehen die Passkeys (mit Gerät und letzter Nutzung) und der Passwort-Status. Passkeys hinzufügen oder entfernen, Passwort festlegen, ändern oder entfernen - der letzte Anmeldeweg lässt sich nie löschen
- **Anmelde-Link per E-Mail:** der Weg zurück nach verlorenem Passkey oder vergessenem Passwort. 15 Minuten gültig, nur einmal benutzbar; die Antwort verrät nicht, ob es ein Konto gibt. Nach der Anmeldung per Link bietet der Konto-Dialog direkt an, einen neuen Passkey anzulegen oder ein Passwort zu setzen. Im Admin-Reiter „Benutzer“ gibt es dafür „Anmelde-Link senden“, dazu die Anmeldewege je Konto

### Changed
- **Konto-Anfragen haben zwei Kontingente:** Passwort-Prüfungen, neue Konten, Code-Eingaben, Mails und Änderungen an Anmeldewegen bleiben bei 20 pro 10 Minuten und IP; reine Abfragen (Rangliste, Anmeldewege, Passkey-Anfragen) haben ein großzügiges eigenes Kontingent. Vorher teilten sich alle Aufrufe das enge Kontingent - eine Familie hinter einem Router (eine IP) konnte es schon beim mehrfachen Öffnen des Konto-Dialogs aufbrauchen
- Neue Server-Abhängigkeit `@simplewebauthn/server` (MIT, reines JavaScript, wird nur bei Bedarf geladen; ohne sie bleiben Passkeys aus). Die Regel für externe Pakete lautet jetzt: nur, wenn es wirklich sinnvoll und notwendig ist (siehe Doku „Contributing“)

## [2.45.0] - 2026-10-05

### Changed
- **Neu trainiertes Modell für die mittleren Bots** (`models/pikdame-medium.onnx`). Ein- und Ausgabe sind unverändert (377 Beobachtungswerte, 54 Aktionen) - das Modell passt zum aktuellen `StateEncoder` und ersetzt das bisherige ohne weitere Änderungen. Wirkt mit aktiven ONNX-Bots (Standard im Docker-Image); betrifft auch die Tages-Challenge, die gegen mittlere Bots läuft

## [2.44.2] - 2026-10-05

### Changed
- **Registrieren übernimmt den Spielernamen:** Beim Wechsel auf „Registrieren“ steht der selbst gewählte Spielername schon im Feld (nicht der automatisch vergebene „Spieler123“, und nie über bereits Eingetipptes)
- **Anmelden und Registrieren sind echte Formulare:** Passwort-Manager wie Bitwarden oder der iCloud-Schlüsselbund erkennen die Felder dadurch zuverlässiger. Absenden geht jetzt auch mit der Eingabetaste
- Admin-Seite, Reiter „Benutzer“: Knöpfe deutlich sichtbarer; Name und E-Mail stehen zusammen, damit am Desktop nichts mehr abgeschnitten wird
- Admin-Seite, Monitoring: Die Karte „Datenverzeichnis“ zeigt den **belegten** Platz („11,6 GB von 76,4 GB belegt“)
- Admin-Seite, Konfiguration: **Darüberfahren oder Antippen einer Variable zeigt ihren Wert.** Passwörter und Tokens bleiben verborgen („geheim“), ein Passwort in der Datenbank-URL erscheint als `***`, bei `_FILE`-Secrets nur der Dateipfad

### Fixed
- **Monitoring-Diagramme aktualisierten sich nicht:** Die Daten kamen alle 15 Sekunden, aber die Zeitachse blieb auf dem Fenster vom ersten Laden stehen - neue Punkte lagen außerhalb des Sichtbaren, erst F5 half. Jetzt wandert die Achse mit; ein selbst gezoomter Ausschnitt bleibt beim Aktualisieren erhalten, Doppelklick führt zurück zur Live-Ansicht
- **Konto-Dialog: eingetippter Text war fast unsichtbar** (helle Schrift auf heller Karte in den dunklen Themes) - ein vorausgefüllter Name sah aus wie ein Platzhalter

## [2.44.1] - 2026-10-05

### Fixed
- **Admin-Seite: `/admin/` mit Schrägstrich am Ende ergab nach der Anmeldung „Nicht gefunden“** (die Autovervollständigung des Browsers hängt ihn gern an). Adressen mit Schrägstrich am Ende werden jetzt auf die Variante ohne weitergeleitet. Ist die Admin-Seite aus, bleibt es beim 404

## [2.44.0] - 2026-10-05

### Added
- **Gast-Fortschritt wandert ins Konto:** Wer erst als Gast gespielt und danach denselben Namen registriert hat, behält alles. Das Profil unter dem Namen (Statistik, Abzeichen, Tagesaufgaben) gehörte ohnehin schon dazu; jetzt werden einmalig auch die Zähler des Kontos - Stufe, Spiele, Siege und die **aktuelle Saison-Rangliste** - auf den Stand des Profils angehoben. Das geschieht beim Bestätigen der E-Mail bzw. bei bereits bestätigten Konten bei der nächsten Anmeldung. Angehoben statt addiert: Spiele, die schon aufs Konto gebucht wurden, zählen nicht doppelt
- **Admin-Seite, Reiter „Benutzer“:** alle registrierten Konten mit E-Mail-Adresse, Status (bestätigt / Link offen / Link abgelaufen), Registrierungsdatum, EP, Spielen, Siegen und Saison-EP. Pro Konto „Mail neu senden“ (nur unbestätigte Konten, neuer 48-Stunden-Link, der alte wird ungültig) und „Löschen“ (mit Rückfrage; das Gast-Profil unter dem Namen bleibt erhalten). Am Telefon als Karten statt Tabelle
- **Admin-Seite, Reiter „Monitoring“:** Arbeitsspeicher und CPU des App-Containers gegen seine Limits, Reaktionszeit des Servers (Event-Loop), verbundene Spieler, Arbeitsspeicher und Last des ganzen Servers, freier Platz im Datenverzeichnis. Dazu **Verlaufsdiagramme wie in der Hetzner-Konsole**: Zeitraum 1 Std / 24 Std / 7 Tage / 30 Tage, Fadenkreuz über alle Diagramme gleichzeitig, Bereich aufziehen zum Heranzoomen, Lücken zeigen, wann der Server nicht lief. Für RAM, CPU und Reaktionszeit wird neben dem Mittel auch die Spitze je Intervall gezeigt. Der Verlauf liegt im Datenverzeichnis und übersteht Deploys und Neustarts. Aktualisiert sich alle 15 Sekunden
- Diagramm-Bibliothek **uPlot** (MIT, ~50 KB), lokal ausgeliefert wie alle anderen Dateien, nur auf dem Monitoring-Reiter geladen

## [2.43.0] - 2026-10-05

### Changed
- **Ein einziges Docker-Image mit gelernten ONNX-Bots, standardmäßig an.** `ghcr.io/floriandeutsch89/pikdame-local` enthält jetzt die ONNX-Laufzeit und die Modelle; die Bots spielen mit dem trainierten Netz. `PIKDAME_ONNX=0` schaltet auf die Heuristik-Bots (Helm: `onnx.enabled=false`). Fällt Laufzeit oder Modell aus, übernimmt wie bisher die Heuristik und das Log sagt es
- Basis ist jetzt **Debian slim statt Alpine**, weil die ONNX-Laufzeit glibc braucht. Größe ~436 MB statt 265 MB (das bisherige ONNX-Image hatte ~2 GB: Es enthielt Windows-, macOS- und CUDA-Bibliotheken, die im Container nie geladen werden - die werden jetzt beim Bau entfernt). Gemessen unter den Prod-Limits: ~35 MB Arbeitsspeicher bei zwei Partien gegen Zen-Bots, Limits unverändert
- Ohne Docker (`node server.js`, z. B. iPhone/CodeApp) ändert sich nichts: Das Repo hat weiterhin keine native Abhängigkeit, dort spielen die Heuristik-Bots

### Removed
- **Das Image `pikdame-local-onnx` wird nicht mehr veröffentlicht.** Wer seine Compose-Datei darauf umgestellt hatte: Image-Zeile zurück auf `ghcr.io/floriandeutsch89/pikdame-local:latest` (sonst bleibt sie auf dem letzten Stand stehen). Ebenso entfallen `docker/Dockerfile.onnx` und `helm/pikdame/values-onnx.yaml`

### Fixed
- **Sicherheitslücken im ONNX-Pfad:** Das bisherige ONNX-Image hatte 10 behebbare Funde der Stufe HIGH (OpenSSL, PCRE2 aus dem Debian-Basisimage; `adm-zip` aus dem Installationsskript der ONNX-Laufzeit). Das Image spielt jetzt beim Bau die Debian-Sicherheitsupdates ein und entfernt `adm-zip`/`global-agent`, die nur bei der Installation gebraucht werden. Trivy: 0 Funde. Da es nur noch ein Image gibt, prüft CI jetzt genau das ausgelieferte Image; der Smoke-Test bricht ab, wenn es die ONNX-Bots nicht aktiviert

## [2.42.0] - 2026-10-04

### Added
- **Konfigurationsbericht beim Start:** Der Server listet im Log pro Funktion (Datenverzeichnis, Konten, Datenbank, E-Mail, öffentliche Adresse, Proxy, ONNX-Bots, Admin-Seite) ✓/⚠/✗/– und nennt bei halb eingerichteten Funktionen die fehlenden Variablen, Probleme zuerst. Werte von Secrets erscheinen nie
- **SMTP-Prüfung beim Start:** Ist ein Mailserver eingetragen, meldet sich der Server einmal an und wieder ab, ohne etwas zu senden. Falscher Host, Port, TLS-Modus oder falsches Passwort fallen so sofort auf statt erst bei der ersten Registrierung
- **Admin-Seite `/admin`** (optional, nur mit `PIKDAME_ADMIN_TOKEN`): zeigt denselben Bericht samt aller beteiligten Variablen je Eintrag (gesetzt/nicht gesetzt, nie Werte), das Ergebnis der SMTP-Prüfung und Laufzeitwerte; Knöpfe „Verbindung prüfen“ und „Testmail senden“. Nur lesend - die Konfiguration bleibt in der Compose-Datei. Ohne Token antwortet `/admin` mit 404
- **Admin-Passwort als Argon2id-Hash** (wie bei Vaultwarden): In `PIKDAME_ADMIN_TOKEN` steht nur der Hash, nie das Passwort. Erzeugen mit `docker compose exec pikdame node game/AdminToken.js --generate` (oder ohne `--generate` für ein eigenes Passwort, verdeckte Eingabe). Geprüft wird mit dem in Node eingebauten Argon2 - keine neue Abhängigkeit. Ein Klartext-Token geht weiter, der Bericht warnt dann. Anmeldung über den Login-Dialog des Browsers, Sperre nach 10 Fehlversuchen pro IP bzw. 30 pro Minute insgesamt, CSRF-Schutz, höchstens 5 Testmails in 10 Minuten. Schritt-für-Schritt-Anleitung in der Doku: „Config check and admin page“

## [2.41.0] - 2026-10-04

### Changed
- **Neuer klassischer Kartenrücken:** feines Rautenmuster in einem dunkleren Ton der Theme-Farbe, heller Innenrand wie bei echten Karten und das ♠ in einem Medaillon statt einer flachen, leuchtenden Fläche. Rahmen und Medaillon gelten auch für die freischaltbaren Rücken. Die Vorschau in der Kartenrücken-Galerie zeigt jetzt den tatsächlichen Rücken (bisher graublau)

## [2.40.0] - 2026-10-04

### Changed
- **Spieltisch mit Material:** Feine Körnung über der ganzen Tischfläche und ein dunklerer Rand, der den Blick zur Mitte (Auslagen, Stapel) lenkt - der Tisch wirkt nicht mehr wie eine flache App-Fläche. Im hellen Küchentisch-Theme entsprechend dezenter. Reines CSS, kein Download
- **Punktestand im Hochformat am Ende seines Fortschrittsbalkens** statt allein in einer eigenen Zeile unten links unter der Hand

### Fixed
- **„+Punkte“-Einblendungen und Emotes von Mitspielern stiegen in die Kopfzeile** und lagen über Pause- und Einstellungsknopf. Sie starten jetzt in der Mitte des Spielerplatzes

### Removed
- Ungenutzte Regel für ein ♠Q-Wasserzeichen auf dem Tisch (war seit v1.27.0 nie sichtbar)

## [2.39.0] - 2026-10-04

### Changed
- **Neu trainiertes Zen-Modell** (`models/pikdame-zen.onnx`, 100 Mio. Trainingsschritte statt bisher 40 Mio.). Ein- und Ausgabe sind unverändert (377 Beobachtungswerte, 54 Aktionen) - das Modell passt zum aktuellen `StateEncoder` und ersetzt das bisherige ohne weitere Änderungen. Wirkt nur mit aktiven ONNX-Bots (ONNX-Image bzw. `PIKDAME_ONNX`); das Standard-Image spielt weiter mit der Heuristik
- Abhängigkeiten aktualisiert: jsdom 30.1.1→30.1.2 (Test-Abhängigkeit; der CI-Job `dependency-check` war seit dem Erscheinen der Version für jeden PR rot)

## [2.38.0] - 2026-10-02

### Added
- **Spielhilfen als Einstellungen:** Wer beim Ablagestapel und beim Anlegen lieber selbst nachdenkt, kann die Hinweise abschalten. Neuer Block „Spielhilfen“ in den Einstellungen der Startseite (Schalter) und im Einstellungsblatt am Tisch (Zeilen), pro Gerät gespeichert: **Spiel-Tipps** (bestand schon), **Ablage-Hinweis** (leuchtet der Ablagestapel nur, wenn die oberste Karte passt?) und **Anlege-Hinweis** (grüne Rahmen an passenden Auslagen). Standard: Ablage-Hinweis aus, Anlege-Hinweis an (wie bisher). Im Tutorial sind beide Hinweise immer an; ein neuer Bonus-Schritt weist darauf hin. Der Server prüft jeden Zug wie zuvor, die Hinweise ändern keine Regel
- Bei ausgeschaltetem Anlege-Hinweis spricht der Zug-Tipp nur noch von „einer deiner Auslagen“ statt von „grün markierten“

### Changed
- **Ablage-Hinweis (aus 2.37.0) ist jetzt abschaltbar und standardmäßig aus.** Aus verhält sich der Ablagestapel wie vor 2.37.0: Er leuchtet in der Zieh-Phase immer, eine nicht erlaubte Aufnahme wird erst vom Server mit Begründung abgelehnt

## [2.37.0] - 2026-10-01

### Added
- **Bot-Tempo als Tischeinstellung:** In der Spiel-Lobby steht unter den Hausregeln „Bot-Tempo“ (Schnell · Normal · Gemütlich). „Schnell“ halbiert die Bedenkzeit der Bots, „Gemütlich“ verdoppelt sie (Normal bleibt bei 0,7–1,3 s). Reines Tempo, am Spielverlauf ändert sich nichts. Mit „Gemütlich“ lassen sich Bot-Züge besser verfolgen
- **Ablage-Hinweis nach Serverwahrheit:** Der Server meldet dem Spieler am Zug, ob die oberste Ablagekarte aufgenommen werden darf (`discardTakeable`)

### Changed
- **Ablagestapel glüht nur noch, wenn die Aufnahme erlaubt ist.** Vorher leuchteten beide Stapel in der Zieh-Phase immer. Ist die Aufnahme nicht möglich, ist die Karte abgedunkelt und es gibt weder Ton noch Flug-Animation; der Tipp darauf erklärt wie bisher per Meldung, warum es nicht geht
- **Hand ab 14 Karten am Telefon (hochkant) zweireihig** statt einer Reihe mit 19–26 px schmalen Streifen oder seitlichem Scrollen. Jede Karte hat jetzt einen rund 37 px breiten Tippstreifen, es muss nichts mehr gescrollt werden. Querformat und Desktop behalten den Fächer
- **Rundenende-Ergebnis passt aufs Telefon:** Eine Zeile pro Spieler (Name · gesamt · Rundenpunkte), sortiert nach Rundenpunkten (am Spielende nach Gesamtstand). Die Aufschlüsselung ist nur für die eigene Zeile da und startet zugeklappt, die Zusammenfassung zeigt „+Ausgelegt −Hand“. Die Reaktionsleiste (15 Emotes in drei Zeilen) liegt hinter einem Knopf neben „Weiter“. Gemessen mit 4 Spielern: alle 4 Zeilen sichtbar im Hochformat und am Desktop (vorher ca. 1,7 bzw. 2,9), im Querformat alle 4 statt 1
- **Studio-Vorspann nur noch einmal pro Gerät** (statt bei jedem App-Start, ca. 8 s) und gar nicht bei Einladungslinks (`?session=…`). Wer „Voll“ in den Einstellungen wählt, sieht ihn weiterhin bei jeder Sitzung

### Fixed
- **Beendete Partie wird im Hauptmenü nicht mehr zum Weiterspielen angeboten:** Steht der Partiesieger fest, erscheint „Weiterspielen (CODE)“ bzw. „Challenge fortsetzen“ nicht mehr. Der Server meldet dafür `finished` in der Antwort auf `checkSession`
- Abhängigkeit aktualisiert: pg 8.23.0→8.23.1 (der CI-Job `dependency-check` war seit dem Erscheinen der Version für jeden PR rot)
- **Ausgewählte Karten wurden in der scrollenden Hand oben abgeschnitten** (Rang und Farbe halb verdeckt): Der Fächer im Scroll-Modus ließ nur 4 px Platz für das Anheben der Auswahl statt 14 px

## [2.36.1] - 2026-09-29

### Fixed
- **Minimierte Tages-Challenge wiederfinden:** Läuft die heutige Challenge noch (App minimiert oder geschlossen), führt die Challenge-Kachel direkt zurück in diese Partie, statt eine neue zu starten. Der Knopf auf dem Startbildschirm heißt dann „Challenge fortsetzen“ statt „Weiterspielen (CODE)“

## [2.36.0] - 2026-09-28

### Changed
- **„Zurücklegen“ sitzt jetzt am Ablagestapel:** Nach dem Aufnehmen der Ablage erscheint der Knopf als beschrifteter Chip direkt am Stapel, den er zurücknimmt, statt in der Aktionsleiste. Dort rutschte er ohne ausgewählte Karte genau auf den Platz von „Abwerfen“, und ein gewohnter Tipp machte die Aufnahme versehentlich rückgängig
- **Feste Plätze in der Aktionsleiste:** Die Reihe ist immer „Auslegen“/„Abwerfen“ · „Auswahl löschen“ · „Rückgängig“ (als Pfeil-Symbol), mittig und mit gleichen Abständen. „Auslegen“ und „Abwerfen“ teilen sich einen gleich breiten Platz. Ein ausgeblendeter Knopf hinterlässt eine Lücke, statt dass der nächste auf seinen Platz nachrückt

### Fixed
- „Rückgängig“ verschwand, wenn nach dem Auslegen keine Karte ausgewählt und kein Hinweis sichtbar war: Die Aktionsleiste klappte dann komplett ein

## [2.35.0] - 2026-09-28

### Changed
- **Neuer Spieltag um Mitternacht deutscher Zeit:** Tages-Challenge, Tagesaufgaben, Tagesrätsel, Tagesserie, Wochenwertung und Saison wechseln jetzt um 00:00 Uhr (Europe/Berlin, Sommer- und Winterzeit) statt um 00:00 UTC, also 02:00 bzw. 01:00 Uhr. Die neue Challenge ist damit ab Mitternacht spielbar. „Noch mal probieren“ nach Mitternacht startet die Challenge des neuen Tages statt noch einmal das Deck vom Vortag
- **Tages-Challenge später am Tag fortsetzen:** App minimieren, Tab schließen oder Verbindung verlieren bricht die Challenge nicht mehr nach 90 Sekunden (bzw. 20 Minuten mit Pause) ab. Die Partie wartet bis Mitternacht und lässt sich über „Fortsetzen“ auf demselben Gerät weiterspielen. Ein Pause-Klick ist dafür nicht nötig. Die leere Sitzung wird in dieser Zeit auch nicht mehr nach 30 Minuten aufgeräumt. Tutorial und Mehrspieler-Tische behalten ihre bisherigen Fristen
- Die Pause- und Abbruch-Meldungen im Protokoll sind jetzt auch auf Englisch übersetzt

### Fixed
- Challenge-Verlauf und Wochenwertung rechnen in Kalendertagen: An den Tagen der Zeitumstellung (23 bzw. 25 Stunden) konnte sonst ein Tag übersprungen oder doppelt gezählt werden

## [2.34.0] - 2026-09-27

### Changed
- **Rundenende verrät keine Gegner-Handkarten mehr:** Die Aufschlüsselung („Auf der Hand: ♠Q 100, 2× Joker 40 …“) gibt es nur noch für die eigene Zeile. Aus ihr ließ sich ablesen, was ein Gegner zurückgehalten hatte, und daraus seine Spielweise. Der Server schickt die Handkarten-Klassen, die Pik Dame und die Joker auf der Hand eines Gegners gar nicht mehr an andere Spieler, auch nicht im Hintergrund. Rundenpunkte, Gesamtstand und die Zahl der Handkarten bleiben sichtbar. Die Minuspunkte eines Gegners ergeben sich weiterhin rechnerisch aus Rundenpunkten und Ausgelegtem. Die Auswertungen am Spielende („Damen-Magnet“, „Pik Dame erwischt“) bleiben bewusst erhalten. Bots haben diese Daten nie ausgewertet
- Abhängigkeiten aktualisiert: ws 8.21.3→8.22.0 (der CI-Job `dependency-check` war seit dem Erscheinen der Version für jeden PR rot)

## [2.33.0] - 2026-09-26

### Changed
- **Spieltisch am Telefon: Kopfzeile einzeilig.** Home, Zug-Status und Aktionen stehen in einer Reihe; der Status darf zweizeilig umbrechen statt abgeschnitten zu werden. Runde und „Du gibst“ stehen jetzt in der Handleiste neben der Kartenzahl („15 Karten · R1“). Die Kopfzeile ist 61 statt 96 px hoch, in allen Layouts einheitlich
- **Startbildschirm:** Wiederkehrende Spieler sehen statt eines Eingabefelds ihren Namen mit Avatar als Chip, ein Tipp ändert ihn. Die Pik-Plakette neben dem Schriftzug entfällt (der Kartenfächer ist das Markenzeichen). Die vier Modus-Kacheln haben je eine eigene Icon-Farbe. „Verbunden.“ steht nicht mehr dauerhaft da, die Zeile erscheint nur noch bei Verbindungsproblemen
- **Spiel-Lobby:** Reihenfolge Code, Spieleranzahl, Sitzordnung, Hausregeln; die Tagesaufgaben stehen darunter. „Spiel starten“ ist der farbige Hauptknopf. Die Sitzordnung wird per Griff gezogen statt mit ▲▼ geklickt (Tastatur: Pfeiltasten auf dem Griff), der Geber trägt einen Stern-Chip, Bots zeigen ihre Stärke als Text („Zen“, „Mittel“, „Leicht“), bereite Spieler einen Haken. Am Desktop zweispaltig: Code, Spieleranzahl und Hausregeln links, Sitzordnung rechts, dazu zwei dezente Karten im Hintergrund
- **Icons statt Emoji** für Geber-Stern, Sitzordnung, Hinweis „Nur der Organisator…“, Ablage-Vorschau und Bot-Stärke an den Gegner-Chips; der Rundenstart-Spruch kommt ohne 🃏

### Fixed
- **Fußzeilen-Links am iPhone:** „Rommé-Regeln“ lief links aus dem Bild, „Pik Dame oder Hearts?“ brach vierzeilig um. Die Links umbrechen jetzt als Ganzes
- **Startleiste der Lobby:** Unter „Spiel starten“ schien ein Streifen der Sitzliste durch (die Leiste klebte 32 px über dem unteren Rand)

## [2.32.0] - 2026-09-26

### Added
- **Joker ohne Nachfrage:** Die Reihenfolge, in der die Karten angetippt werden, legt fest, wofür ein Joker in einer Folge steht - Joker vor der 9 ist die 8, Joker nach der 10 der Bube, Joker zwischen 9 und Bube die 10 (abwärts getippt funktioniert genauso). Eine Vorschauzeile über den Knöpfen zeigt es vor dem Auslegen („Joker = 8♥“). Der Nachfrage-Dialog erscheint nur noch, wenn die Auswahl Satz UND Folge sein kann (eine Dame + zwei Joker) oder die Reihenfolge keine Folge ergibt. Bots wählen weiter die kanonische Variante
- **Rückgängig:** Jede Auslege-Aktion des laufenden Zugs (neue Auslage, Anlegen, Joker-Tausch) lässt sich per „↩︎ Rückgängig“ zurücknehmen, auch mehrfach nacheinander - Hand, Auslagen, ausgeschiedene Joker und Kartengedächtnis kehren exakt zurück. Nicht mehr, sobald die Pflicht-Aufnahmekarte gelegt ist (der Reststapel wurde übernommen) und nie nach dem Abwurf

### Changed
- **Ein Satz je Wert:** Wer einen zweiten Satz mit demselben Wert auslegt (3×7 neben 3×7), bekommt keine zweite Auslage mehr - die Karten wandern automatisch in den bestehenden Satz. Ein Joker, der dort schon eine Farbe vertritt, wechselt dabei auf eine noch freie Farbe (kommen beide echten Karo-7, kann er nicht Karo bleiben). Bots verhalten sich genauso. Passt die Vereinigung nicht mehr (mehr als 8 Karten, nur mit Jokern möglich), liegt der zweite Satz wie bisher separat - der Zug wird nie verweigert, damit die Pflicht-Aufnahmekarte (Lehre aus v1.53.1) nicht in eine Sackgasse führt. Protokoll: „erweitert den eigenen Satz um 3 Karten"
- **Kein Ausmachen per Joker-Tausch:** Die letzte Handkarte muss immer abgeworfen werden. Bisher durfte man sie gegen einen Joker in der eigenen Auslage tauschen und die Runde damit sofort beenden (Bots taten das gezielt als „Joker-Ausstieg“). Der Tausch verlangt jetzt mindestens zwei Handkarten, Bots planen ihn mit der letzten Karte nicht mehr, und der Client markiert bei nur einer Handkarte keine Anlege- oder Tauschziele mehr. Die Spielregeln sagen es ausdrücklich

### Fixed
- **Abwurfpflicht nach Stapel-Aufnahme:** Wer eine einzelne Ablagekarte aufnahm (Stapel danach leer), konnte sie zusammen mit ALLEN restlichen Handkarten auslegen und die Runde ohne Abwurf beenden - z. B. Hand 2♠ 3♠ K♠, Ablage A♠, gelegt K-A-2-3. Die Ausnahme „Pflichtkarte ist dabei“ greift jetzt nur noch, wenn es keine kleinere Kombination gibt, die eine Handkarte verschont (Tischentscheidung v1.85.2: die Abwurfpflicht gilt ausnahmslos). Betraf vor allem Zen-Bots, die stets die längste Folge legen; sie legen jetzt A-2-3 und werfen den König ab

## [2.31.0] - 2026-09-26

### Changed
- **Startbildschirm kompakter:** Der Kopf (Kartenfächer, Wortmarke, Tagline) nahm am iPhone ein Drittel des Bildschirms ein, Tagesaufgaben und Stammtisch-Chips lagen unter dem Fold. Jetzt: kleinerer Kopf, „Neues Spiel“ und der Beitritts-Code direkt darunter, die vier Modi (Tutorial, Challenge, Tagesrätsel, Stammtisch) als EINE Reihe aus Icon-Kacheln, die Tagesaufgaben als aufklappbares Feld, dessen Kopfzeile Stufe, Tagesserie und „erledigt“ zeigt (am Telefon zu, am Desktop offen - die letzte Wahl bleibt gespeichert). Am iPhone passt der ganze Startbildschirm ohne Scrollen; im Querformat entfallen Kartenfächer und Tagline; am Desktop ist die Spalte 400 statt 340 px breit

## [2.30.0] - 2026-09-26

### Added
- **Stammtisch: ein fester Tisch für die eigene Runde.** Über „Stammtisch“ im Startbildschirm wird ein Tisch mit dauerhaftem Code (`ST…`) gegründet. Wer den Code eingibt, landet immer am aktuellen Tisch der Gruppe - läuft gerade keiner, wird er eröffnet. Der Stammtisch führt eine Bilanz über alle Partien (Siege, Partien, Schnitt, Direktvergleich der Anwesenden) und eine **Revanche-Serie im Best-of-3**: Der Endbildschirm zeigt den Serienstand, der Knopf heißt „Revanche (Spiel 2 von 3)“, wer zwei Partien gewinnt, holt die Serie. Wer die Verbindung verliert, bekommt seinen Platz über Code und Namen zurück. Zuletzt besuchte Stammtische stehen als Chips im Startbildschirm. Der Stammtisch ist über seinen Code abgeschottet und deshalb auch auf öffentlichen Servern aktiv

## [2.29.0] - 2026-09-26

### Added
- **Tagesrätsel:** eine Hand aus elf Karten, weltweit für alle gleich, eine Frage - welche Karten ergeben die wertvollste Auslage? Die Regel-Engine prüft die Antwort und nennt bei Fehlern den Grund. Lösen bringt 30 EP (einmal pro Tag) und zählt als gespielter Tag für die Tagesserie; „Lösung zeigen“ verrät die Antwort ohne EP

## [2.28.0] - 2026-09-26

### Added
- **Tagesserie:** Wer an aufeinanderfolgenden Tagen spielt, baut eine Serie auf. Ein verpasster Tag pro Woche wird überbrückt (Joker-Tag). Stand und Joker-Tag stehen mit der Stufe über den Tagesaufgaben; die Abzeichen „Eine Woche dabei“ (7) und „Ein Monat dabei“ (30) belohnen die Serie
- **Abzeichen in Stufen:** Damen (1/10/50), Partien (10/50/100), Siege (1/10/50), Siegesserie (3/5/10), Hand aus (1/5) und Tagesserie (7/30) sind jetzt Familien mit Stufenpunkten auf einer Kachel. Fünf neue Abzeichen aus echten Spielfakten: **Ringschluss** (Folge über K-A-2), **Die ganze Farbe** (13er-Folge), **Stapelfresser** (10+ Karten vom Ablagestapel genommen und die Runde trotzdem gewonnen), **Drei Meister** (gegen drei Zen-Bots gewonnen), **Ohne Joker** (Partie ohne ausgelegten Joker gewonnen)

## [2.27.0] - 2026-09-26

### Added
- **Reaktionen: 15 statt 7** in zwei Reihen (🙈 🤔 😎 🍀 🔥 👏 😴 🙏 neu), im Spiel und am Rundenende; die Bots antworten auch auf die neuen. Die Liste lebt einmal in `game/Emotes.js`, ein Vertragstest hält Client und Server synchron
- **Level schaltet frei:** die acht neuen Reaktionen ab Stufe 2 bis 12 (serverseitig geprüft, nicht im Public-Mode) und der Kartenrücken „Meister“ ab Stufe 10. Gesperrte Reaktionen bleiben sichtbar und nennen ihre Stufe

## [2.26.0] - 2026-09-26

### Added
- **Rundenende mit Aufschlüsselung pro Karte:** unter jeder Ergebniszeile steht aufklappbar, woraus die Zahl besteht („Ausgelegt: 3× 10/B/D/K 30 · Auf der Hand: ♠Q 100, Ass 20“); die eigene Zeile ist aufgeklappt
- **Ziehen und Ablegen mit der Maus:** Am Desktop lässt sich eine Handkarte auf eine eigene Auslage (Anlegen/Joker-Tausch) oder auf die Ablage ziehen; eine Mehrfachauswahl wandert mit einer Karte. Am Telefon bleibt das Antippen

## [2.25.1] - 2026-09-26

### Fixed
- **E-Mail-Versand:** Betreffzeilen mit Umlauten werden nach RFC 2047 kodiert (vorher rohes UTF-8 im Header - je nach Relay „bestÃ¤tigen“ oder Ablehnung), der Text geht als Quoted-Printable (7-Bit-sicher), `Date`- und `Message-ID`-Kopfzeilen fehlten (Spam-Filter werten das), `EHLO` nennt jetzt einen Hostnamen statt „pikdame“ (`PIKDAME_SMTP_EHLO`, sonst der Host der Basis-URL). Ein hängender SMTP-Dialog wird nach 15 s sauber abgebrochen
- **Konto-API hinter dem Reverse-Proxy:** Das Rate-Limit las die Adresse des Proxys statt des Clients - der ganze Server teilte sich 20 Registrierungen/Anmeldungen pro 10 Minuten. Jetzt zählt die echte Client-Adresse (`PIKDAME_TRUST_PROXY`)
- **Konten (SQLite):** zwei gleichzeitige Registrierungen desselben Namens endeten mit einem 500er statt „bereits registriert“; abgelaufene Anmelde-Sitzungen wurden nie gelöscht (jetzt beim Login bereinigt, auch in PostgreSQL). Die Bestätigungsseite escaped den Namen; fehlt `PIKDAME_BASE_URL` hinter einem Proxy, warnt der Start (der Link würde sonst aus dem `Host`-Header gebaut)

## [2.25.0] - 2026-09-26

### Added
- **Verbindungsanzeige am Tisch.** Bricht die Verbindung während einer Partie ab, erscheint unter der Kopfzeile „Verbindung weg - verbinde neu …“ (ohne Netz: „Offline - warte auf Netz …“). Bisher stand das nur in der Statuszeile der Lobby - am Tisch passierte beim Tippen einfach nichts. Eine Aktion ohne Verbindung meldet jetzt „Aktion nicht gesendet“ und löst sofort einen Neuaufbau aus, statt still verloren zu gehen

### Changed
- **Deutlich stabiler im Zug und bei schwachem Netz (EDGE).** Im Funkloch oder beim Zellwechsel stirbt die Verbindung oft, ohne dass der Browser es merkt - die Partie wirkte minutenlang eingefroren. Der Client prüft die Verbindung jetzt selbst: Bleibt eine Antwort auf einen eigenen Zug 3 s aus oder ist die Leitung 10 s still, fragt er per Ping nach; kommt binnen 8 s keine Antwort, baut er sofort eine neue Verbindung auf und setzt am selben Platz fort. Ein hängender Verbindungsaufbau wird nach 12 s abgebrochen und mit wachsendem Abstand neu versucht. Nach der Rückkehr aus dem Hintergrund wird die Verbindung sofort geprüft
- **~90 % weniger Datenvolumen pro Zug.** Das Kompressionsfenster der WebSocket-Verbindung ist jetzt groß genug für einen ganzen Spielstand, sodass jeder neue Stand nur noch als Unterschied zum vorigen übertragen wird: gemessen ~200 Byte statt ~1,9 KB pro Spielstand (vorher ~10 KB unkomprimiert). Serverseitig kostet das ~96 KB Speicher pro Verbindung

## [2.24.0] - 2026-09-26

### Added
- **Sicherheitsprüfung gegen versehentlich eingecheckte Geheimnisse.** Neuer CI-Job `secret-scan`: Er schlägt fehl, sobald eine Datei im Repository liegt, die nach Geheimnis oder privaten Laufzeitdaten aussieht (`.env`, Schlüssel, Terraform-Variablen, Konten-Datenbank; lokal: `npm run secrets:check`), und durchsucht mit gitleaks die gesamte Versionsgeschichte nach Zugangsdaten. Der Erstlauf über alle 263 Commits war sauber. `.gitignore` deckt jetzt jede `.env`-Variante, Schlüsseldateien und `terraform/*.tfvars` ab; die CI läuft mit reinen Leserechten (`permissions: contents: read`)

### Changed
- **Desktop-Tisch nutzt den Bildschirm.** Die Stapel stehen ab 1100 px Fensterbreite in einer Spalte rechts neben den Auslagen statt in einer eigenen Zeile darüber - bei 1366×768 bekamen die Auslagen vorher nur ~170 px Höhe, die zweite Reihe war nur als Streifen zu sehen. Die App ist breiter (bis 1600 px), die Auslagen der Mitspieler stehen zweispaltig nebeneinander, und die Auslagen-Karten sind größer
- **Kopfzeile in einer Zeile** - „Du bist am Zug“ steht am Desktop und im Querformat zwischen den Knöpfen statt in einer eigenen Zeile darunter
- **Querformat: Punktestand in der Kartenleiste.** Er steht jetzt links neben der Kartenzahl statt in einer eigenen Zeile unter dem Fächer - noch einmal ~34 px mehr für die Auslagen. Der dünne Fortschrittsbalken entfällt quer; die Farbe der Punkte zeigt den Stand weiterhin

### Fixed
- **Querformat am Telefon ist wieder spielbar.** Beim kompletten Durchspielen auf iPhone 16 Pro und Pro Max quer lag der Ablagestapel unter der Hand, die Auslagen bekamen nur 63 px Höhe - und sobald „Auslegen“ erschien, gar keine mehr. Spätere Regeln im Stylesheet hebelten das Querformat-Layout aus. Jetzt: Kopfzeile in einer Zeile, Stapel nebeneinander rechts neben Gegnern und Auslagen, Hand kompakter und die volle Bildschirmbreite (vorher blieb am Pro Max links und rechts ein dunkler Rand). Die Auslagen haben dadurch doppelt so viel Platz (125 px statt 63 px am 16 Pro)
- **Rundenende im Querformat zeigt die Punkte.** Die Ergebniskarte ist quer jetzt zweispaltig - links Ergebnis und Punkteliste, rechts die Knöpfe. Vorher war die Punkteliste auf einen schmalen Streifen zusammengedrückt
- **Die gerade gezogene Karte ist von ausgewählten Karten zu unterscheiden.** Beide trugen denselben türkisen Rand - wählte man Karten aus, ging die neue Karte darin unter. Die Zieh-Markierung ist jetzt bernsteinfarben (im Filz-Theme mit goldenem Akzent: hellblau); ist die neue Karte zusätzlich ausgewählt, zeigt sie beide Ränder
- Kleinigkeiten: Anführungszeichen in Hinweisen typografisch korrekt („Fortsetzen“ statt „Fortsetzen"); allein am Tisch sagt das Pause-Fenster nicht mehr „alle müssen zustimmen“; eigene Züge erscheinen nicht mehr zusätzlich als Einblendung mitten über den Auslagen (im Tutorial weiterhin); die Farbthemen-Knöpfe haben eine größere Tippfläche; ein Server, der seinen Port nicht bekommt, beendet sich mit Fehlercode statt mit 0
- **„Auslegen“ und „Auswahl löschen“ sind mindestens 44 px hoch** (vorher 38-40 px) - die beiden am häufigsten getippten Knöpfe im Zug lagen unter der Mindestgröße für Tippziele
- Ein Server-Test wartete fest 2,2 s auf den Serverstart und wurde unter Last rot; er fragt jetzt ab, bis der Server antwortet

## [2.23.0] - 2026-09-26

### Changed
- **Laufende Partien überleben jetzt auch einen Absturz.** Der Spielstand aller Tische wird zusätzlich jede Minute auf das Datenvolume geschrieben (nur wenn sich etwas geändert hat), nicht mehr ausschließlich beim geordneten Herunterfahren. Ein OOM-Kill, `kill -9` oder Host-Neustart kostet damit höchstens die letzte Minute statt der ganzen Partie. Snapshots, die älter als 30 Minuten sind, werden beim Start verworfen statt wiederhergestellt
- **Deutlich weniger Datenvolumen im Spiel.** WebSocket-Nachrichten werden jetzt komprimiert (`permessage-deflate`). Ein Spielstand pro Zug schrumpft von ~10 KB auf ~2 KB - spürbar im Mobilfunknetz. Caddys `encode` komprimiert nur HTTP, nie WebSocket-Frames; Browser handeln die Kompression selbst aus

### Fixed
- **Pause mit mehreren Spielern funktioniert sichtbar.** Die Abstimmung (alle Menschen am Tisch müssen zustimmen - fürs Pausieren wie fürs Fortsetzen) lief serverseitig schon korrekt, aber der Zwischenstand stand nur im Tooltip des Pause-Knopfs, den das Telefon nie anzeigt. Wer tippte, sah scheinbar nichts passieren, und die anderen erfuhren nicht, dass sie gefragt werden. Jetzt zeigt der Knopf den Stand (z. B. „1/2"), der Vorschlagende bekommt eine Bestätigung und alle anderen eine Aufforderung zum Zustimmen - wie beim Aufgeben. Allein am Tisch pausiert das Spiel wie bisher sofort
- **Eine gezogene Pik Dame wird wieder hervorgehoben.** Eine veraltete CSS-Regel schaltete die Zieh-Markierung für die Pik Dame ab, zugunsten einer „Pik-Dame-Optik", die es nicht mehr gibt - die Karte blieb dadurch unmarkiert. Der Rand der Markierung hängt außerdem nicht mehr allein an der Animation
- **Testlauf von 77 s auf ~18 s.** Die Übernahme-, Zug- und Bot-Timer des Spiels hielten einen Prozess ohne Server künstlich am Leben - jede Testdatei mit getrenntem Spieler wartete die 75-s-Gnadenfrist ab. Die Timer sind jetzt wie die übrigen `unref()`t; im laufenden Server ändert sich nichts

## [2.22.0] - 2026-09-23

### Changed
- **Neu trainiertes Zen-Modell** (`models/pikdame-zen.onnx`, 40 Mio. Trainingsschritte). Ein- und Ausgabe sind unverändert (377 Beobachtungswerte, 54 Aktionen) - das Modell passt zum aktuellen `StateEncoder` und ersetzt das bisherige ohne weitere Änderungen. Wirkt nur mit aktiven ONNX-Bots (ONNX-Image bzw. `PIKDAME_ONNX`); das Standard-Image spielt weiter mit der Heuristik

## [2.21.2] - 2026-09-23

### Fixed
- **RL-Training bricht nicht mehr mit `JSONDecodeError` ab.** Die Env-Bridge (`scripts/rl-env-server.js`) ließ die normalen Bot-Timer des Spiels laufen. Während der PPO-Update-Phase feuerten sie im Hintergrund, spielten Züge an der Umgebung vorbei und nahmen - sobald `onnxruntime-node` und Modelle installiert waren - den ONNX-Pfad, dessen `console.log` auf stdout landete und das JSON-Protokoll zerstörte. Die Bridge schaltet die Bot-Timer jetzt ab, erzwingt die Heuristik (`PIKDAME_ONNX=0`) und leitet `console.log` auf stderr um
- **Rundenende: Die unterste Zeile verschwindet nicht mehr unbemerkt.** Beim Aufklappen von „Mehr" wird die Ergebnisliste kürzer und scrollt - auf dem Telefon rutschte so die Zeile des Rundensiegers aus dem Bild, ohne dass die Verlaufskante „da ist noch mehr" anzeigte. Die Kante wird jetzt auch beim Aufklappen, beim Wechsel zwischen „Ergebnis" und „Statistik" und bei jeder Größenänderung (Drehen, Fenster) neu geprüft

## [2.21.1] - 2026-09-23

### Fixed
- **Pik-Dame-Karte im Startbildschirm: ♠ und Q sitzen jetzt mittig.** Die beiden Zeichen hingen im oberen Teil der Karte, das Pik berührte fast den Rand. Sie sind nun als Gruppe senkrecht und waagerecht zentriert; das Q war durch die verringerte Laufweite zusätzlich leicht nach rechts versetzt. Im Browser (Telefon 393×852 und Desktop 1440×900) nachgemessen: Abweichung zur Kartenmitte unter einem Pixel

### Changed
- Abhängigkeiten aktualisiert: jsdom 30.1.0→30.1.1 (Test-Abhängigkeit; der CI-Job `dependency-check` war seit dem Erscheinen der Version für jeden PR rot)

## [2.21.0] - 2026-09-21

### Geändert
- Abhängigkeiten aktualisiert (automatischer Dependabot-Check): jsdom 30.0.1→30.1.0

## [2.20.2] - 2026-08-12

### Fixed
- **CI-Job `docker-security` schlug bei der Hadolint-Aktualisierung fehl** (Dependabot-PR #252, 3.1.0 → 3.5.0): Die neue Fassung bringt Hadolint 2.15.1 mit, das zwei zusätzliche Regeln kennt. Beide greifen hier **zu Unrecht**, deshalb sind sie mit Begründung ausgenommen statt das Dockerfile zu verschlechtern:
  - **DL3066** („nicht-numerische Nutzer-ID womöglich nicht auflösbar"): Der Name ist auflösbar - er wird zwei Zeilen vorher mit **fester UID/GID 10001** angelegt, und zwar absichtlich, damit der Host die eingehängten Geheimnisdateien auf eine bekannte ID übertragen kann. `USER 10001` statt des Namens würde die Gruppe verlieren und die Absicht unlesbar machen
  - **DL3025** („JSON-Notation für CMD/ENTRYPOINT"): Betrifft das `HEALTHCHECK CMD`, das eine Shell **braucht** - es löst `${PORT}` auf und stützt sich auf `|| exit 1`. In JSON-Notation liefe es ohne Shell, beides bräche still
- **Zusätzlich gefunden:** `Dockerfile.onnx` hatte dieselben zwei Befunde und wäre beim nächsten Lauf ebenfalls rot geworden - der fehlgeschlagene Schritt hatte die späteren Schritte nur übersprungen, sodass es im PR noch gar nicht sichtbar war. Dort ebenfalls ausgenommen, mit eigener Prüfung der Begründung (Debian-Basis, `groupadd`/`useradd`, ebenfalls feste 10001)
- Die Aktion ist gleich mit auf **3.5.0** angehoben, womit der Dependabot-PR gegenstandslos wird
- Gegengeprüft mit Hadolint 2.15.1 lokal: alle drei Dockerfiles laufen mit den neuen Listen durch, ohne die Ausnahmen schlagen beide betroffenen Dateien fehl, und die Caddy-Datei behält ihre schmale Liste - die Ausnahmen sind also nötig und nicht zu breit gesetzt

## [2.20.1] - 2026-08-12

### Added
- **Tutorial-Modus in den Ratgeber-Texten erwähnt:** Er war bisher nur beiläufig in einer FAQ-Antwort zu finden, im sichtbaren Text der Startseite und auf den Themenseiten gar nicht. Neu ist ein eigener Abschnitt auf der Startseite („Neu bei Rommé? Das Tutorial führt dich durch"), ein Einstiegs-Abschnitt auf `/pik-dame-strategie` vor den Taktik-Tipps und ein Hinweis am Ende der `/romme-regeln`
- **Neuer FAQ-Eintrag** „Wie lernt man Pik Dame als Anfänger?" mit der Antwort in den ersten zwei Sätzen - die Frage, die Einsteiger tatsächlich stellen
- Beschrieben werden dabei die Eigenschaften, die das Tutorial ausmachen und im Code so umgesetzt sind: **festes Kartendeck** (jeder Anfänger bekommt dieselbe Starthand, ausgewählt mit fertigem Satz, drei Damen inklusive Pik Dame und einem Joker), **situationsabhängige Hinweise** mit Markierung der Karten und des Zugziels, Erklärung der Regel bei abgelehnten Zügen und **kein Zug-Timer**
- Am laufenden Server geprüft, dass die Erwähnungen ohne JavaScript im ausgelieferten Text stehen und damit für Suchmaschinen und KI-Systeme lesbar sind

## [2.20.0] - 2026-08-12

### Added
- **Neue Themenseite `/pik-dame-strategie`:** Taktik-Ratgeber mit den fünf wichtigsten Regeln als Aufzählung, einer **Punktetabelle** und einer Faustregel zum Aufnehmen des Ablagestapels. Bewusst dicht und ohne Werbetext - Aufzählungen und Tabellen statt langer Fließtexte
- **Neue Themenseite `/pik-dame-oder-hearts`:** Beantwortet die häufigste Verwechslung direkt. Zwei verschiedene Kartenspiele heißen „Pik Dame" - die hier spielbare **Rommé-Variante** (Pik Dame = 100 Pluspunkte) und das **Stichspiel Hearts** / „Schwarze Maria" (Pik Dame = Strafpunkte). Mit Vergleichstabelle über Spielart, Punktwertung, Kartenzahl, Kartenweitergabe und Joker
- **Über-uns-Abschnitt auf der Startseite:** Wer das Spiel betreibt (Flodex Interactive), dass es kostenlos, browserbasiert, ohne Download, ohne Anmeldung und ohne Werbung läuft, und dass der Quellcode unter MIT-Lizenz offen ist
- **Zwei neue FAQ-Einträge** in den strukturierten Daten der Startseite: „Ist Pik Dame das gleiche wie Hearts?" und „Wer betreibt Pik Dame?" - beide mit der Antwort in den ersten ein bis zwei Sätzen, damit KI-Systeme und Suchergebnisse sie direkt übernehmen können
- Beide Seiten mit vollständigen strukturierten Daten (Artikel, FAQ, Brotkrumen-Pfad), in der Sitemap, vom Server unter sprechender Adresse geroutet und von der Startseite aus verlinkt - in der Fußzeile **und** im Fließtext

### Bewusst NICHT umgesetzt
- Eine Vorlage schlug als FAQ-Antwort vor, die Pik Dame bringe **„13 Strafpunkte"**. Das ist die Regel des Stichspiels *Hearts*, nicht die dieses Spiels - hier zählt sie **100 Punkte** (ausgelegt plus, auf der Hand minus). Solche Inhalte hätten falsche Regeln über das eigene Spiel verbreitet, genau diese Texte werden von KI-Systemen wörtlich übernommen, und Besucher auf der Suche nach Hearts wären sofort wieder abgesprungen. Statt Hearts-Begriffe („Stichspiel", „Kartenweitergabe", „Schwarze Maria") als eigene auszugeben, kommen sie jetzt ausschließlich in der **Abgrenzung** vor - fachlich korrekt und trotzdem für die Suchanfragen auffindbar

## [2.19.0] - 2026-08-12

### Fixed
- **Auch Joker-Tausch konnte die Pflichtkarte aus der Ablagestapel-Aufnahme umgehen** (Nutzer-Klarstellung zu v2.18.0: „Auch der Joker Tausch gilt nicht für die Ablagekarten"). Derselbe Fehler wie beim einfachen Anlegen: Der Tausch verbraucht ebenfalls keine Handkarte und hätte die Aufnahme-Rechtfertigung („Kombination MIT Handkarten") ebenso unterlaufen können. `swapJoker` lehnt die Pflichtkarte jetzt genauso ab wie `layOffCard` - einzig eine **neue Kombination mit Handkarten** (`layoutMeld`) erfüllt die Pflicht noch
- Die Ausweich-Regel gegen eine Abwurf-Sackgasse (v1.85.2) hatte den Joker-Tausch als letzte Ausnahme „kostet keine Handkarte" behalten - auch die ist jetzt raus. Nur noch: ein Reststapel folgt, oder die Hand-Kombination selbst lässt eine Karte übrig
- Grüner Anlege-Rahmen und Tutorial-Hinweis im Client zeigen bei der Pflichtkarte konsequent **kein** Auslage-Ziel mehr - weder Anlegen noch Tausch werden angeboten, nur die neue Kombination
- **Bestätigt statt geändert:** Die Regel gilt ausschließlich für den Ablagestapel. Das Merkmal, das die Pflicht auslöst, wird ausschließlich beim Aufnehmen der Ablage gesetzt - beim verdeckten Ziehen vom Nachziehstapel existiert es nie, jede Karte von dort ist uneingeschränkt frei verwendbar (Anlegen, Tausch, alles). Das war bereits durch die bestehende Architektur so - am echten Code verifiziert, nicht angenommen
- 60 simulierte Partien (359 Runden) empirisch geprüft: Kein Bot bleibt an der Pflichtkarte hängen, obwohl ihm jetzt zwei statt einem Weg fehlen
- Ein historischer Regressionstest, der Joker-Tausch noch als gültigen Ausweg für die Pflichtkarte prüfte, ist auf die neue Erwartung umgestellt (Ablehnung, kein Deadlock, Weg über neue Kombination bleibt offen) - dieselbe Lehre wie ursprünglich, nur der richtige Ausgang. Zwei getrennte Gegenproben bestätigen beide Teile des Fixes unabhängig voneinander

## [2.18.0] - 2026-08-12

### Fixed
- **Pflichtkarte nach Ablagestapel-Aufnahme konnte per Anlegen an eine bestehende Auslage entladen werden - die Handkarten-Rechtfertigung wurde damit umgangen** (Spieler-Report mit konkretem Beispiel: Herz Dame aufgenommen, weil sie mit Herz König + Joker eine neue Folge bildet; stattdessen einfach an einen bereits bestehenden Damen-Drilling angelegt, König und Joker blieben unangetastet auf der Hand). Die Aufnahme-Regel sagt ausdrücklich: „Die Anlegbarkeit an bestehende Auslagen berechtigt NICHT zur Aufnahme" - genau diese Rechtfertigung wurde beim Entladen der Pflicht nicht mehr geprüft, jede Karte mit *irgendeiner* zufälligen Hand-Kombination ließ sich so nehmen und dann trotzdem nur an eine unabhängige Auslage kleben
- Einfaches Anlegen der Pflichtkarte an eine bestehende Auslage wird jetzt abgelehnt. Sie muss entweder in einer **neuen Kombination mit Handkarten** ausgelegt werden (genau das hat die Aufnahme gerechtfertigt), oder per **Joker-Tausch** in eine eigene Auslage einwechseln - dieser eigenständige, bereits vorher getestete Weg bleibt unverändert erlaubt
- Die Ausweich-Regel gegen eine Abwurf-Sackgasse (v1.85.2: Aufnahme wird verweigert, wenn danach keine Karte zum Abwerfen übrig bliebe) beruhte für den Fall „Anlegen kostet keine Handkarte" auf demselben jetzt gesperrten Weg - auf Joker-Tausch umgestellt, sonst hätte der Fix in seltenen Fällen zur Sackgasse führen können
- Bot-Verhalten geprüft und angepasst: Der Notfall-Rückfallpfad für Bots versuchte bisher zuerst denselben Anlege-Weg - entfernt, da er jetzt immer scheitert; der Rückfall auf eine neue Kombination war bereits vorhanden und durch die Aufnahme-Berechtigung selbst garantiert erfolgreich
- Der grüne Anlege-Rahmen im Client zeigt bei der Pflichtkarte nur noch Joker-Tausch-Ziele - vorher hätte er weiterhin bestehende Auslagen als Ziel markiert, obwohl der Server das inzwischen ablehnt. Hinweistexte in Spiel und Tutorial angepasst, die bisher „auslegen oder anlegen" als gleichwertige Wege nannten
- Neuer End-to-End-Test reproduziert das gemeldete Beispiel exakt (Herz Dame, Herz König + Joker auf der Hand, Damen-Drilling in eigener Auslage) und prüft beide Wege: der Anlege-Versuch wird abgelehnt und lässt Auslage wie Hand unverändert, der Weg über eine neue Kombination gelingt. Gegengeprüft: ohne den Fix schlägt der Test an

## [2.17.0] - 2026-08-12

### Fixed
- **Ein Joker in der Hand „verwandelte" sich scheinbar in eine andere Karte** (Spieler-Report: „hatte 2 Joker auf der Hand, im nächsten Zug war einer plötzlich was anderes"): Über sechs vollständig simulierte Partien war keine Datenverfälschung nachweisbar - der eigentliche Fehler steckte in der Sortierung des Kartenfächers. Zwei Joker galten dort als „gleich" (der Vergleich gab `0` zurück), wodurch ihre Reihenfolge bei jedem Neuzeichnen von der Sortier-Stabilität der jeweiligen Browser-Engine abhing. Zwei optisch identische Joker konnten dadurch beim nächsten Zug scheinbar die Plätze tauschen - für den Spieler sah es aus, als wäre einer „zu etwas anderem" geworden, dabei stand nur der jeweils andere Joker jetzt an dessen Stelle. Joker werden jetzt stabil nach ihrer Karten-ID sortiert

### Added
- **Explizites Pausieren in der Tages-Challenge und im Tutorial:** Wird das Spiel über den Pause-Knopf angehalten, bevor sich der Spieler trennt, gilt jetzt eine großzügige **20-Minuten-Frist** statt der normalen 90 Sekunden, bevor ein Solo-Spiel ohne Wertung abgebrochen wird. Ohne diese Unterscheidung lief die kurze Solo-Uhr trotz gedrückter Pause weiter und hätte das Spiel abgebrochen, während am Bildschirm „pausiert" stand
- **Persönliche Spielhistorie im Statistik-Overlay:** Neuer Reiter „Meine Partien" neben der bisherigen Bestenliste zeigt die letzten 20 abgeschlossenen Partien unter dem eigenen Namen - Datum, Gegner, Endstand, Sieg/Niederlage, Rundenzahl, mit Kennzeichnung für Tages-Challenge-Partien. Die Filter- und Kürzungslogik lebt als eigene, reine Funktion (`historyForPlayer`) in `GameHistoryStore.js` und ist ohne laufenden Server prüfbar. Respektiert denselben `PUBLIC_MODE`-Schalter wie die bestehende Statistik
- **Pokal-Symbol beim Partiesieg** (Vorbild Codenames): Der Partiegewinn zeigte bisher dieselbe goldene Krone wie jeder einzelne Rundengewinn - „eine Runde gewonnen" und „die ganze Partie gewonnen" waren optisch nicht zu unterscheiden. Ein neu gezeichnetes Pokal-Symbol markiert jetzt ausschließlich den Partiesieg, mit einer eigenen, etwas ausgelasseneren Eintritts-Animation. Die Krone bleibt unverändert für Rundengewinne

### Technisch
- Neuer Server-Nachrichtentyp `getGameHistory` (respektiert `PUBLIC_MODE`, liefert nur die Übersichtsdaten, nicht die komplette Runde-für-Runde-Aufzeichnung)
- Rauchtest deckt die neue Historie-Ansicht (Reiterwechsel, Serverantwort, Sprachwechsel-Auffrischung) und die Pokal/Krone-Unterscheidung beim Partieende ab; alle neuen Verhaltensweisen mit echten Gegenproben (schlagen mit dem alten Code fehl)


### Fixed
- **Ausgewählter Joker markierte nur Sätze, keine Folgen** (Spieler-Report mit Bildschirmfoto): Die Vorschau verlangte auch bei einer **einzelnen** Karte ein **eindeutiges** Ergebnis. Ein Joker passt an eine Folge aber an **beide Enden** - zwei Möglichkeiten, also blieb der Rahmen aus, obwohl das Anlegen einwandfrei funktioniert
- Der entscheidende Unterschied: Bei einer **einzelnen** Karte **lehnt der Server Mehrdeutigkeit nicht ab, sondern fragt nach** („oben oder unten anlegen?"). Der grüne Rahmen verspricht dort also nichts Falsches. Er erscheint jetzt, sobald **mindestens eine** Platzierung möglich ist. Bei einer **Mehrfach-Auswahl** bleibt es beim strengen Test - dort weist der Server Mehrdeutiges wirklich zurück
- Rauchtest mit genau dieser Tischsituation (Satz **und** Folge, Joker ausgewählt); gegengeprüft mit dem alten Verhalten

## [2.15.1] - 2026-08-10

### Fixed
- **Bot übernahm den Platz, obwohl der Spieler verbunden war** (Spieler-Report: „ich konnte alles live sehen und weiterklicken, trotzdem spielte der Bot für mich"): Bei einer Neuverbindung - etwa nach kurzem Funkloch - registriert sich der **neue** Socket sofort, das `close` des **alten** trifft erst danach ein. Dieses verspätete Ereignis markierte den gerade zurückgekehrten Spieler als getrennt. Bildschirm und Klicks funktionierten weiter (die neue Verbindung war ja intakt), aber nach Ablauf der Gnadenfrist übernahm ein Bot den Sitz
- Ein `close` wird jetzt **nur noch beachtet, wenn es vom aktuellen Socket des Spielers stammt**. Veraltete Ereignisse werden ignoriert
- **Zweites Sicherheitsnetz:** Jede eingehende Nachricht beweist, dass der Spieler da ist - gilt er fälschlich als getrennt, wird das sofort korrigiert, bevor die Gnadenfrist abläuft. Bewusst über denselben Weg wie eine echte Rückkehr, damit nichts vergessen wird (Übernahme-Zeitgeber stoppen, Zug-Timer neu setzen)

### Added
- **Integrationstest mit echtem Server:** Er baut den Wettlauf nach (verbinden, neu verbinden, dann das alte `close`) und prüft, dass der Spieler verbunden bleibt. Der Fehler lag in der Verdrahtung zwischen WebSocket-Ereignissen und Spielzustand - eine Attrappe hätte ihn nicht gezeigt. Gegengeprüft: Mit dem alten Stand schlägt der Test an

## [2.15.0] - 2026-08-09

### Fixed
- **Gleichstand über 1000 Punkten beendete das Spiel mit einem faktisch zufälligen Sieger** (Spieler-Report: beide 1060 Punkte): Bei Punktgleichheit gewann schlicht der **erste Eintrag in der internen Reihenfolge**. Jetzt gilt die Familienregel - bei Gleichstand an der Spitze wird **eine weitere Runde mit allen Spielern** gespielt, bis jemand allein vorn liegt. Auch mehrfacher Gleichstand (drei Spieler) und Gleichstand weit über der Schwelle sind abgedeckt; ein Gleichstand **unterhalb** der Spitze bleibt folgenlos
- Das Protokoll sagt jetzt, **warum** weitergespielt wird („Gleichstand bei 1060 Punkten (Flodex und Renate) - es wird eine weitere Runde gespielt.") - ohne Ansage wirkt das wie ein Fehler. Mit englischer Übersetzung

### Documentation
- **Die Regel fehlte tatsächlich** und ist jetzt an allen vier Stellen ergänzt: Spielregeln in der App (deutsch und englisch), Themenseite `/romme-regeln` und Handbuch

### Investigated
- **Häufigkeit von zwei Pik Damen auf einer Hand geprüft** (Verdacht auf Fehler beim Mischen): Über 200.000 simulierte Runden hält ein Spieler in **6,94 %** der Runden beide Damen - der theoretische Erwartungswert liegt bei **7,01 %**, gleichmäßig über alle Sitzplätze verteilt. Das Mischen ist ein korrektes Fisher-Yates-Verfahren. Dreimal in einer Partie ist Pech, kein Fehler: bei sieben Runden tritt das in etwa jeder 100. Partie auf

## [2.14.1] - 2026-08-09

### Documentation
- **Hotspot-/CodeApp-Betrieb aus README und Handbuch entfernt:** Die Vergleichstabelle „On the go (offline)" gegen „Hosted", der komplette Abschnitt zur Einrichtung über den iPhone-Hotspot und alle verstreuten Verweise darauf sind raus. Der gehostete Betrieb ist der einzige dokumentierte Weg
- **Die Projektregeln bleiben - nur ihre Begründung ist neu:** „Keine neuen npm-Abhängigkeiten" und „kein CDN im Ladepfad" standen bisher mit dem Hotspot begründet. Beide sind aus eigenem Recht sinnvoll (kleine Angriffsfläche, kein Build-Schritt, Datenschutz, Ladezeit, keine Ausfälle Dritter) und gelten unverändert weiter - nur so beschrieben, dass sie ohne den alten Modus verständlich sind
- Auch in `CLAUDE.md` entfernt, obwohl nicht ausdrücklich genannt: Diese Datei steuert die weitere Arbeit am Projekt, dort hätte der Modus sonst als Anforderung weitergelebt
- Geprüft, dass keine toten Sprungmarken zurückbleiben (der Inhaltsverweis auf den gelöschten Abschnitt ist mitentfernt)

## [2.14.0] - 2026-08-09

### Changed
- **Beim Filtern auf einen Mitspieler bleiben die eigenen Auslagen sichtbar** (Nutzer-Wunsch): Wer entscheidet, welche Karte er gefahrlos abwirft, braucht **beide** Seiten gleichzeitig - was der Nachbar anlegen könnte **und** was die eigene Auslage aufnimmt. Bisher verschwanden die eigenen Auslagen, sobald man auf einen anderen Spieler filterte
- Die Filterleiste benennt das jetzt: „Auslagen von X und dir – tippen für alle". Filtert man auf **sich selbst**, bleibt es unverändert bei der reinen Eigenansicht - das ist ja der Zweck dieses Filters
- Hat man selbst noch nichts ausgelegt, erscheint auch dafür der Hinweis „Du hast noch nichts ausgelegt", damit klar ist, dass die Auslage leer und nicht ausgeblendet ist
- Der Rauchtest prüft beide Richtungen im DOM (Fremdfilter zeigt beide, Eigenfilter nur die eigenen); gegengeprüft mit dem alten Verhalten

## [2.13.0] - 2026-08-09

### Fixed
- **„Googlebot durch robots.txt blockiert" für `/statusz`** (Search-Console-Meldung): Diese Adresse liefert die Versionsnummer und steuert die Selbstaktualisierung - der Client ruft sie beim Rendern auf. Gesperrt zu werden meldete Google deshalb als blockierte Ressource **der Seite, die gerade indexiert werden soll**. Die Sperre ist raus; stattdessen hält eine `X-Robots-Tag: noindex`-Kopfzeile die Antwort aus dem Index. Eine Anfrage zu blockieren und ein Dokument aus dem Index zu halten sind zwei verschiedene Aufgaben - robots.txt ist für die zweite das falsche Werkzeug
- **Sprachwechsel ließ „Angemeldet als …" stehen** - gefunden vom neuen Vertragstest, bevor es jemand melden konnte

### Added
- **Vertragstest gegen die ganze Fehlerklasse „Text bleibt in der alten Sprache":** Er sammelt alle Funktionen, die übersetzten Text ins DOM schreiben - **auch indirekt** über Hilfsfunktionen wie `questMeta()` - und verlangt, dass jede davon beim Sprachwechsel erneut läuft. Funktionen, die nicht veralten können (Overlays, die beim Öffnen neu bauen; die Verbindungsanzeige), stehen mit Begründung auf einer Ausnahmeliste. Gegengeprüft: Entfernt man eine Auffrischung, benennt der Test die betroffene Funktion
- Der erste Entwurf des Tests prüfte nur auf direkte `L()`-Aufrufe und hätte den Tagesaufgaben-Fehler aus 2.12.1 **nicht** gefunden - die Gegenprobe hat das aufgedeckt

## [2.12.2] - 2026-08-09

### Fixed
- **Fehlerflut beim Verbindungsaufbau** (Nutzer-Report: `ERR_NAME_NOT_RESOLVED`): Nach einem Abbruch versuchte der Client stur **alle 2 Sekunden** neu zu verbinden - auch dann, wenn das Gerät gar kein Netz hatte. Jede Runde erzeugte eine neue Fehlermeldung, ohne dass der schnelle Neuversuch etwas gebracht hätte. Jetzt wachsen die Abstände (1, 2, 4, 8, 15, 30 Sekunden, mit leichter Streuung, damit nach einem Serverneustart nicht alle Geräte gleichzeitig anklopfen)
- **Ohne Netz wird gar nicht erst versucht.** Die Anzeige sagt dann „Offline - warte auf Netz..."; sobald das Gerät wieder Netz meldet oder die App in den Vordergrund kommt, wird **sofort** verbunden, statt den Wartezeitgeber abzusitzen
- Nach einem Verbindungsfehler wird kein zweiter Zeitgeber mehr gestartet: Auf `error` folgt immer `close`, vorher konnten dadurch zwei Wiederverbindungs-Schleifen parallel laufen
- Der Rauchtest simuliert Netzverlust und -rückkehr und prüft beides; gegengeprüft für beide Richtungen

## [2.12.1] - 2026-08-09

### Fixed
- **Sprachwechsel griff nicht bei den Tagesaufgaben** (Nutzer-Report): Die Aufgabentexte werden im Code erzeugt und nicht aus dem HTML übersetzt - beim Umschalten wurde die Liste aber nicht neu gezeichnet und blieb in der alten Sprache stehen. Dieselbe Fehlerklasse wie beim „Weiterspielen"-Knopf in 1.88.1
- Bei der Gelegenheit **zwei weitere Anzeigen desselben Bereichs** mitgeprüft und behoben: die Erfolge-Galerie und die Fortschrittsanzeige des Kontos hätten aus demselben Grund hängenbleiben können
- Der Rauchtest schaltet jetzt mit echten Aufgabendaten zwischen Deutsch und Englisch hin und zurück und prüft die Liste im DOM - gegengeprüft: Ohne die Auffrischung schlägt er an

## [2.12.0] - 2026-08-09

### Added
- **Drei eigenständige Themenseiten** unter sprechenden Adressen: **/romme-regeln** (kompletter Spielablauf: Sätze, Folgen, Joker, Zug, Punkte, Ausmachen), **/pik-dame-regeln** (die 100-Punkte-Sonderregel, wie man die Karte loswird, Schreibweisen, Abgrenzung zum gleichnamigen Hearts-Spiel) und **/kartenspiele-zu-zweit** (was sich zu zweit ändert, Bots, Challenge)
- Hintergrund: Eine einzelne Seite kann nur für **ein** Hauptthema ranken. Der Regeltext steckte bisher in einem aufklappbaren Block der Spielseite und konkurrierte dort mit dem Spiel selbst - als eigene Seiten können sie für ihre jeweiligen Suchanfragen gefunden werden
- Jede Seite trägt eigene strukturierte Daten (Artikel, FAQ, Brotkrumen-Pfad), einen Selbstverweis auf ihre saubere Adresse und Verweise auf die jeweils anderen Seiten. Die Spielseite verlinkt sie in der Fußzeile **und** im Fließtext - ohne interne Verweise wird eine Seite kaum gefunden
- Alle drei stehen in der Sitemap; der Server liefert sie ohne `.html`-Endung aus (nur die saubere Form ist kanonisch, sonst wäre es doppelter Inhalt)

### Added (Tests)
- Der SEO-Vertragstest deckt die neuen Seiten ab: vorhanden, indexierbar, selbst-kanonisch auf die saubere Adresse, echter Titel, aussagekräftige Beschreibung, `h1`, **vom Server geroutet** und **von der Spielseite verlinkt**; dazu gültige, seitenspezifische strukturierte Daten. Gegengeprüft: Fehlt die Route oder der interne Verweis, schlägt der Test an. Zusätzlich am laufenden Server geprüft, dass alle drei Adressen wirklich 200 liefern

## [2.11.0] - 2026-08-09

### Changed
- **Suchbegriffe erweitert:** „Kartenspiel kostenlos" und „Pik Dame kostenlos" sind aufgenommen, dazu naheliegende Varianten, nach denen tatsächlich gesucht wird - „Kartenspiel kostenlos online spielen", „Kartenspiele kostenlos", „Pikdame kostenlos", „Rommé kostenlos", „Kartenspiel ohne Anmeldung", „Kartenspiel ohne Download", „Kartenspiel zu zweit", „Kartenspiel mit Freunden online"
- **Neuer sichtbarer Abschnitt „Kartenspiel kostenlos - was heißt das hier?"**: Begriffe nur in den Metadaten wären versteckter Text, den Suchmaschinen abstrafen. Der Absatz beantwortet die Frage hinter der Suche ehrlich - kein Kaufpreis, keine Werbung, keine Abos, keine Kaufoptionen, kein Download, Konto freiwillig
- **Zwei neue FAQ-Einträge** in den strukturierten Daten (Chance auf eine direkte Antwort in den Suchergebnissen): „Gibt es hier ein Kartenspiel kostenlos ohne Anmeldung?" und „Kann man Pik Dame auch alleine gegen den Computer spielen?"
- `alternateName` um „Pik Dame kostenlos" und „Kartenspiel kostenlos" ergänzt; `lastmod` der Sitemap fortgeschrieben

### Added
- Der SEO-Vertragstest sichert die neuen Begriffe in **beide** Richtungen: Sie müssen in den Metadaten **und** im lesbaren Text stehen, und die Auszeichnung als kostenfrei (`isAccessibleForFree`, Preis 0) muss die Aussage decken - eine „kostenlos"-Behauptung ohne passende Auszeichnung wäre irreführend

## [2.10.0] - 2026-08-09

### Changed
- **Das Caddy-Image wird nur noch neu gebaut, wenn sich wirklich etwas am Image ändert**: entweder das Rezept (`docker/caddy/**`, also Dockerfile ODER Caddyfile - und damit jede Änderung am sha256-Wert der Sicherheitsregel) oder die **Caddy-Version** des Basis-Images, gelesen aus dessen Label `org.opencontainers.image.version`. Sonst wird das vorhandene Image nur für die neue Version umetikettiert (Sekunden statt eines Go-Baus unter QEMU)
- Vorher verglich die Prüfung **Digests** der beiden Basis-Images. Die ändern sich auch dann, wenn dieselbe Caddy-Version bloß neu veröffentlicht wird (etwa ein Alpine-Patch) - das hielt den Proxy frisch, baute aber häufig neu. **Bewusste Abwägung:** So ein reines Neuveröffentlichen löst jetzt KEINEN Bau mehr aus; eine neue Caddy-Version, eine Dockerfile- oder eine Caddyfile-Änderung schon. Wer zwischendurch ein frisches Basis-Image erzwingen will, ändert etwas unter `docker/caddy/` - das ändert den Rezept-Fingerabdruck
- Die Version kommt allein aus dem Laufzeit-Image: `caddy:2-builder-alpine` trägt gar kein Versions-Label, und beide Marken erscheinen gemeinsam aus derselben Veröffentlichung. xcaddy übersetzt die jeweils aktuelle Caddy-Version - genau das, was das Label meldet
- Das Image trägt statt zweier Digest-Label jetzt `online.pikdame.caddy.base.version`. Beim ersten Lauf nach der Umstellung fehlt es am veröffentlichten Image, deshalb wird **genau einmal** neu gebaut; danach greift der Vergleich

### Added
- **Bau-Zwischenspeicher für alle drei Images** (`RUN --mount=type=cache`): Das Caddy-Image legt Gos Übersetzungs- und Modul-Zwischenspeicher (`/root/.cache/go-build`, `/go/pkg/mod`) ab, die beiden Node-Images den npm-Zwischenspeicher (`/root/.npm`). Gemessen auf amd64, Schicht ungültig aber Bau-Zwischenspeicher erhalten: Caddy **33 s -> 3 s**, ONNX-Abhängigkeiten **42 s -> 33 s**, App-Image 5 s -> 4 s
- **Wichtig zur Einordnung:** In der GitHub-CI bringt das nichts. Diese Zwischenspeicher liegen am Bau-Dienst, und `cache-to: type=gha` sichert **Schichten**, keine Mounts - ein flüchtiger Läufer startet jedes Mal leer. Dort bleibt der Schichten-Zwischenspeicher entscheidend, der schon eingerichtet ist (`cache-from`/`cache-to` mit eigenem `scope=caddy`). Der Gewinn liegt bei lokalen und selbst betriebenen Läufern. Nebenwirkung überall: Der npm-Zwischenspeicher landet nicht mehr in der Schicht
- Beim Messen ist `docker build --no-cache` eine Falle: Es leert **auch** die Bau-Zwischenspeicher, dann ist der Gewinn null. Die Schicht muss stattdessen über ein Bau-Argument ungültig gemacht werden - steht als Warnung im Dockerfile
- `test/csp-contract.test.js` hält die neue Prüfung fest: Die Version muss vom Laufzeit-Basis-Image gelesen, gegen das Label des veröffentlichten Images verglichen und beim Bau zurückgeschrieben werden - reißt eine dieser drei Verbindungen, friert die Prüfung stillschweigend ein und eine neue Caddy-Version erreicht den Proxy nie. Ein unlesbares Label gilt weiterhin als „bauen", nie als „unverändert"

## [2.9.0] - 2026-08-09

### Changed
- **Die Caddy-Konfiguration steckt jetzt im Image statt in einem Mount**: `docker/Caddyfile` ist nach `docker/caddy/Caddyfile` gewandert und wird vom Proxy-Image mitgebaut; der Mount `./Caddyfile:/etc/caddy/Caddyfile` in `docker-compose.prod.yml` entfällt. Grund: Die Datei enthält den sha256-Wert des eingebetteten Kopf-Skripts aus `index.html`. Als Mount waren beide **getrennt versioniert** - ein Server, der ein neues App-Image zieht, aber die alte Datei behält, sperrt das Kopf-Skript still aus (keine Crawler-Erkennung, Vorspann bei jedem Aufruf). Ein einmaliges Experiment am Server bleibt möglich: Mount wieder eintragen, Kommentar in der Compose-Datei zeigt wie
- Der Ordnerwechsel ist kein Kosmetik-Schritt: Der Release-Workflow baut das Caddy-Image nur neu, wenn sich sein Fingerabdruck über `docker/caddy/**` ändert. Eine Ebene höher hätte eine Änderung der Sicherheitsregel das alte Image nur **umetikettiert** statt neu gebaut - genau der Fehler, den der Umbau verhindern soll

### Added
- **Sicherheitsnetz gegen auseinanderlaufende Sicherheitsregel und HTML** (drei Ebenen, alle in `npm test`): `test/csp-contract.test.js` rechnet den Wert neu aus und wird rot bei Abweichung (bestand schon), prüft jetzt zusätzlich, dass das Image die Datei wirklich hineinkopiert, dass keine Compose-Datei sie überdeckt, und dass der Release-Fingerabdruck sie erfasst
- `scripts/sync-csp-hash.js` samt `npm run csp:sync` (schreibt) und `npm run csp:check` (meldet nur): Die Antwort auf einen roten Test ist damit ein Befehl statt Base64-Abtippen. Der Test nennt den Befehl in seiner Fehlermeldung. Nachgewiesen: Nach einer Änderung am Kopf-Skript ist die reparierte Datei **byte-identisch** mit der von Hand gepflegten - das Skript fasst nur die Werte an, keine Einrückung

## [2.8.0] - 2026-08-09

### Changed
- **Crawler bauen keine WebSocket-Verbindung mehr auf**: Googles Renderer kann keine öffnen, der Versuch scheiterte also immer - „Verbindungsfehler." landete im indexierten Text und der `close`-Handler versuchte es alle 2 Sekunden erneut, die Seite kam nie zur Ruhe. Das Kopf-Skript setzt jetzt zusätzlich `html.isCrawler` (**eigene** Klasse, nicht `noSplash` wiederverwendet - die trägt auch ein wiederkehrender Besucher), `client.js` überspringt daraufhin `connect()` und lässt die Statuszeile leer. Für Menschen ändert sich nichts; ein Test hält fest, dass ein wiederkehrender Besucher weiterhin verbindet
- **`sitemap.xml` aufgeräumt**: `<changefreq>` und `<priority>` sind raus (Google erklärt ausdrücklich, beide zu ignorieren, und „Priorität 1.0" auf der einzigen URL der Datei sagt ohnehin nichts), dafür steht jetzt `<lastmod>` drin - der einzige Hinweis, den Google tatsächlich liest. Er gehört wie der CHANGELOG in denselben Commit wie eine Inhaltsänderung

### Added
- **Schreibweisen „Pikdame", „Pique Dame" und die Suchphrase „Pik Dame Kartenspiel"**: Beide Schreibweisen sind gebräuchliche Namen derselben Karte, wurden aber nirgends erwähnt - wer so sucht, fand die Seite nicht. Sie stehen jetzt in den strukturierten Daten (`alternateName`, `keywords`), als eigene FAQ-Frage und als kurzer Abschnitt im **aufklappbaren** `seoIntro`-Block. Bewusst an BEIDEN Stellen: Ein Name, der nur in Metadaten existiert und nirgends im Seitentext, wäre versteckter Text und damit ein Verstoß gegen Googles Spam-Richtlinien. Im Startbildschirm ist weiterhin nichts davon zu sehen
- `test/seo-contract.test.js`: hält Sitemap, robots.txt und die JSON-LD-Blöcke zusammen - die Sitemap zeigt genau auf die kanonische URL, bewirbt nichts, was robots.txt sperrt, `lastmod` ist ein echtes Datum, jeder JSON-LD-Block ist gültiges JSON, und jede Schreibweise aus `alternateName` kommt auch im sichtbaren Text vor. Nichts davon sieht man in der Oberfläche; ohne Test fällt es erst auf, wenn Google die Datei nicht mehr ernst nimmt

## [2.7.0] - 2026-08-09

### Changed
- **Docker-Bilder und CI laufen auf Node 26** (vorher 24): `docker/Dockerfile` (alle drei Abschnitte, `node:26-alpine`), `docker/Dockerfile.onnx` (`node:26-slim`) und beide CI-Aufträge samt der Konsistenzprüfung `FROM node:26`. **Hinweis:** 26 ist derzeit die *aktuelle* Linie, die LTS-Phase beginnt erst im Oktober 2026 - wer Verlässlichkeit über Aktualität stellt, bleibt bis dahin besser auf 24
- Die Hinweise zum Node-Major-Update in `.github/dependabot.yml` und im Kommentar von `dependabot-auto.yml` zeigen wieder auf die tatsächlich geprüfte Zeichenkette (`FROM node:26`) - sonst schickt die Automatik beim nächsten Major eine Checkliste, die ins Leere greift
- Der Mindeststand für den Hotspot-/CodeApp-Betrieb bleibt **Node 22** (`node:sqlite` für die Konten). Es gibt keine neue Abhängigkeit und keinen Bau-Schritt; ältere Node-Versionen schalten die Konten weiterhin selbst ab

### Fixed
- **`docker/Dockerfile.onnx` galt git als Binärdatei**: Die Regel `*.onnx binary` in `.gitattributes` ist für Modelldateien gedacht, griff aber auch für den Dockerfile, dessen Name zufällig so endet. Im Diff stand `Bin 3484 -> 3484 bytes` statt der geänderten `FROM`-Zeilen - ausgerechnet ein Basis-Image-Wechsel war damit nicht überprüfbar. Der Pfad ist jetzt ausdrücklich als Text mit Diff ausgenommen

## [2.6.1] - 2026-08-09

Nachtrag zu 2.5.0: Der Vorspann verdeckte die Seite immer noch - ausgerechnet
für das Werkzeug, mit dem man die Behebung prüft.

### Fixed
- **Der Live-Test der Search Console sah weiterhin nur das Logo**: Die Crawler-Erkennung suchte im Wesentlichen nach „bot" im Namen - Googlebot und Bingbot wurden erkannt, aber Google ruft die Seite unter mehreren Namen ab, und der URL-Prüfer der Search Console sowie der Test für Rich-Suchergebnisse melden sich als `Google-InspectionTool`, weitere Abrufe als `GoogleOther`/`Google-Extended`. Ohne „bot" im Namen fielen sie durch das Raster und bekamen den vollen Vorspann. Die Erkennung deckt diese Namen jetzt ab, ebenso die Link-Vorschauen von Facebook und WhatsApp (auch dort erschien bisher nur das Logo statt der Startseite). Am echten Server nachgewiesen: mit `Google-InspectionTool` zeigte https://play.pikdame.online das Logo, mit `Googlebot` die Lobby
- `test/splash-crawler.test.js` prüft die betroffenen Namen jetzt einzeln, und der Durchlauf mit dem echten Client läuft unter `Google-InspectionTool` statt unter `Googlebot` - genau der Fall, den 2.5.0 übersehen hat. Gegenprobe mit iPhone-Safari und Android-Chrome bleibt: normale Besucher sehen den Vorspann weiter
- **Veröffentlichungs-Buchhaltung nachgezogen**: Der Crawler-Fix wurde als „2.5.1” gemergt, während `main` durch den Dependabot-Umbau schon auf 2.6.0 stand - auf diese Version gab es bereits eine Marke, also baute der Release-Workflow nach dem Merge gar nichts. Der Abschnitt heißt jetzt 2.6.1 und passt wieder zu `package.json`. Beim selben Merge war außerdem der Abschnitt zu 2.6.0 aus dieser Datei gefallen (der Branch stand auf dem älteren `main`) - er ist wiederhergestellt

## [2.6.0] - 2026-08-09

### Changed
- **Abhängigkeits-Updates kommen jetzt von Dependabot** statt vom selbstgebauten `deps-update.yml`: montags 03:00 UTC für npm (als Gruppe, damit der CI-Job `dependency-check` grün werden kann), Docker-Basis-Images, die Images der Compose-Dateien und die GitHub-Actions. `dependabot-auto.yml` hängt den Versions-Bump samt deutscher CHANGELOG-Zeile an den PR - ohne ihn würde der Release-Workflow nach dem Merge nichts bauen - und stellt Minor/Patch auf Auto-Merge, sobald alle Prüfungen grün sind
- **Die Automatik handelt über ein GitHub-App-Token statt über einen persönlichen Zugriffsschlüssel**: Der `WORKFLOW_PAT` musste von Hand erneuert werden und die Kette stand still, sobald er ablief. Nötig sind jetzt `DEPS_BOT_APP_ID` und `DEPS_BOT_PRIVATE_KEY` im **Dependabot**-Secret-Speicher (Actions-Secrets sind in Dependabot-Läufen unsichtbar)

### Added
- **Major-Updates bleiben Handarbeit**: Ein neues Node-Basis-Image oder ein Postgres-Major wird nie automatisch gemergt, sondern bekommt Label, Reviewer und einen Kommentar mit der Liste der Stellen, die im selben PR mitwandern müssen (Dockerfiles, `ci.yml`, Versions-Bump)

### Removed
- `deps-update.yml` (npm-only, eigene CI-Warteschleife) - Dependabot deckt mehr Ökosysteme ab und braucht keine Poll-Schleife

## [2.5.0] - 2026-08-09

Auswertung eines PageSpeed-Insights-Berichts plus der Meldung, dass die Google
Search Console beim Live-Test nur den Studio-Vorspann zu sehen bekam.

### Fixed
- **Suchmaschinen sahen nur das Studio-Logo**: Der Vorspann liegt ab dem ersten Bild per CSS über der Lobby - der Live-Test der Search Console rendert genau dieses Bild, Startbildschirm und SEO-Text lagen darunter. Crawler (Googlebot, Bingbot, Lighthouse und weitere) überspringen den Vorspann jetzt vollständig und finden Lobby, Knöpfe und `seoIntro`-Text sofort im gerenderten DOM. Nachgewiesen mit echtem Chrome hinter der echten Caddy-Konfiguration
- **Jeder Seitenaufruf lud alles neu**: Die Dateien wurden mit `no-cache` ausgeliefert, aber ohne Kennzeichnung - „bitte nachfragen" ohne etwas zum Nachfragen. Der Browser holte `client.js` (~220 kB) bei JEDEM Aufruf komplett. Mit `ETag` antwortet der Server bei unverändertem Stand mit 304 und 0 Byte Inhalt; die Selbstaktualisierung nach einem Release bleibt unberührt, weil die Version in der Kennzeichnung steckt
- **Zwei Dateien blockierten die Anzeige unnötig**: `vendor-qrcode.js` (~55 kB) stand im Kopf, obwohl es nur beim Öffnen des QR-Fensters gebraucht wird - es wird jetzt erst beim Klick geladen. `i18n.js` und `client.js` laufen per `defer` nach dem Aufbau der Seite
- **Überschriften sprangen von h1 auf h3**: Die vier Abschnitte des Startbildschirms (Tagesaufgaben, Spieleranzahl, Sitzordnung, Hausregeln) sind jetzt h2 - eine übersprungene Ebene ist für Screenreader ein echtes Hindernis
- **Zoom war gesperrt**: `user-scalable=no, maximum-scale=1.0` verhinderte das Vergrößern. iOS-Safari ignoriert das seit Jahren ohnehin, für alle anderen war es eine Barriere

### Added
- **Reduzierte Bewegung überspringt den Vorspann** ganz (vorher lief eine ruhigere Fassung). Wer ihn in den Einstellungen ausdrücklich auf „voll" gestellt hat, bekommt ihn weiterhin
- **Content-Security-Policy** im erzwungenen Modus, dazu `Cross-Origin-Opener-Policy`. Alles wird von der eigenen Herkunft geladen; das einzige eingebettete Skript ist über seinen sha256-Wert erlaubt. Der WebSocket steht ausdrücklich in `connect-src`, weil Safari `wss://` nicht immer als eigene Herkunft anerkennt
- `test/csp-contract.test.js`: rechnet den sha256-Wert aus `index.html` neu aus und lässt den Bau scheitern, wenn er nicht mehr zur Caddy-Konfiguration passt - sonst würde die Sperre still zuschlagen und der Startbildschirm bei jedem Aufruf kurz aufblitzen. Prüft zusätzlich, dass keine fremde Herkunft eingebunden wird
- `test/splash-crawler.test.js`: startet den echten Client und hält beide Seiten fest - Crawler bekommen kein Vorspann-Element und hinterlassen NICHTS im Sitzungsspeicher, ein normaler erster Besuch bekommt den Vorspann wie gewohnt
- **Verkleinerte Auslieferung im Docker-Bild**: Ein eigener Bau-Abschnitt (`scripts/minify-assets.js`, esbuild) verkleinert JS und CSS - 437 kB werden zu 234 kB, über die Leitung fällt `client.js` von 74 auf 43 kB und `style.css` von 36 auf 19 kB. **Das Verzeichnis im Projekt bleibt unverändert lesbar**: Der Hotspot-/CodeApp-Betrieb liefert `public/` direkt aus dem Checkout aus und bleibt bau-frei. `index.html` wird bewusst NICHT angefasst, sonst passte der sha256-Wert der Sicherheitsregel nicht mehr
- `.gitattributes`: LF in jeder Arbeitskopie. Der sha256-Wert der Sicherheitsregel wird über die tatsächlich ausgelieferten Bytes gebildet - eine Windows-Arbeitskopie mit CRLF ergäbe einen anderen Wert und ein gesperrtes Skript

### Changed
- Symbole werden einen Tag lang zwischengespeichert (sie ändern sich zwischen Veröffentlichungen nicht); alles andere fragt weiterhin bei jedem Aufruf nach

## [2.4.0] - 2026-08-09

Durchspielen des Tutorials im Browser (Telefon- und Desktop-Layout) - der Modus
lief, aber mehrere Lektionen erreichten den Lernenden nie.

### Fixed
- **Der Hinweis-Balken verdeckte die Kopfzeile** - in BEIDEN Layouts lagen `Du bist am Zug` und die Rundenzeile darunter. Ausgerechnet die Zeile, auf die das Tutorial selbst verweist („oben steht immer, wer gerade dran ist"). Der Balken hing an einem geratenen `top: 52px`; jetzt sitzt er an der Oberkante und das Layout hält per gemessener Höhe genau so viel Platz frei
- **Die Wertungs-Lektion war nie lesbar**: Am Rundenende lag der Balken *hinter* dem Ergebnis-Fenster. Beim Tippen auf „Nächste Runde" galt der Schritt trotzdem als gesehen - „Wertung verstehen" war abgehakt, ohne je auf dem Bildschirm gestanden zu haben. Der Balken liegt jetzt über den Fenstern, deren Karte rückt entsprechend nach unten
- **„Spiel starten" war unerreichbar**: Der Schritt wartete auf die Lobby, das Tutorial startet seine Runde aber sofort - der Willkommens-Text war toter Code. Damit wurde die Liste nie vollständig, das Tutorial **schaltete sich nie ab** und trug seine Hinweise in jedes spätere normale Spiel. Der Willkommens-Schritt deckt jetzt beide Einstiege ab
- **Die Regel-Erklärung nach einer Ablehnung erschien grundsätzlich nicht**: Die Fehlermeldung belegt den Meldungs-Platz 5 Sekunden lang mit Vorrang, die Erklärung kam nach 0,9 Sekunden ohne Vorrang und wurde jedes Mal verworfen. Sie erscheint jetzt nach der Fehlermeldung - und deckt zusätzlich den häufigsten Anfängerfehler ab (Farben in einer Folge gemischt) sowie „nur ein Satz je Wert"
- **Ein einzeln gewählter Joker bekam keinen grünen Rahmen**, obwohl der Zug erlaubt ist: Die Prüfung wies Joker sofort ab. Sie nutzt jetzt dieselbe Eindeutigkeits-Suche wie das Anlegen mehrerer Karten - mehrdeutige Fälle (beide Enden einer Folge) bleiben weiter unmarkiert
- **„1 Karten"** im Kartenzähler - jetzt „1 Karte"
- **Pik-Dame-Jubel und Protokoll-Meldung überdruckten sich** (beide in der Bildmitte): „Du sicherst dir 100 Punkte" war unlesbar. Die Meldung rückt jetzt unter das Jubel-Feld
- Der Rundenende-Hinweis nannte einen Knopf „Weiter", der „Nächste Runde" heißt
- Der Hinweis unter der Fortschrittsliste behauptete, abgehakt werde nur per „Verstanden" - tatsächlich zählt seit v1.71 auch eine vorübergegangene Situation

### Added
- **Zwei neue Lektionen**: „An eigene Auslage anlegen" (im Text erwähnt, aber nie gezeigt - kein Schritt hatte je ein Anlege-Ziel markiert) und „Joker zurücktauschen" (der Joker-Schritt sprach von „getauschten Jokern", ohne den Tausch je zu erklären)
- Der Schritt „Auslegen" markiert jetzt auch den **Auslegen-Knopf**, der Abwerf-Schritt zusätzlich den **Fächer** - er zeigte vorher nur auf einen Knopf, den es ohne gewählte Karte noch gar nicht gibt
- Die Fortschrittsliste kennt **Bonus-Punkte** für Lektionen, die an einer seltenen Spielsituation hängen (Ablagestapel aufnehmen, Joker-Tausch). Sie zählen nicht mit, sonst wäre 100 % nicht erreichbar
- Rauchtest prüft Willkommens-Schritt und Singular/Plural des Kartenzählers

### Changed
- **„Pik Dame: +100 oder -100" kommt jetzt VOR „Pik Dame auslegen"**: Erst folgte man dem Rat und legte die Dame aus, danach konnte der erklärende Schritt nie mehr auslösen - er setzt sie auf der Hand voraus
- Wer ohne Namen ins Tutorial startet, heißt „Neuling" statt „Spieler417"

## [2.3.2] - 2026-08-09

### Changed
- **Tages-Challenge wieder gegen Zen-Meister** (Tischentscheidung): Die tägliche Herausforderung soll fordernd sein - gleiche Karten für alle, und die stärksten Gegner. Das **Tutorial bleibt bei „mittel"**: Zen-Meister wären als erste Gegner für Anfänger zu hart, und dort ist die Stufe ohnehin bewusst gewählt (die Anfänger-Stufe würfelt beim Abwurf und wäre nicht reproduzierbar)
- Das Erklär-Fenster nennt jetzt „drei Zen-Meister, die stärksten Bots" (deutsch und englisch) - der Text darf nicht wieder etwas anderes versprechen als der Server einstellt
- Ein Test hält beide Stufen getrennt fest: Challenge = Zen, Tutorial = mittel. Beide Modi teilen sich denselben Setup-Weg, damit fällt eine versehentliche Angleichung sofort auf

## [2.3.1] - 2026-08-09

### Fixed
- **Tages-Challenge und Tutorial spielten weiter gegen Zen-Bots**, obwohl Erklär-Fenster und Changelog „drei mittlere Bots" versprachen (Spieler-Report): Der Server setzte die Stufe über `setHouseRules(...)` - die **Bot-Stärke ist aber keine Hausregel**. `setHouseRules` übernimmt nur bekannte Schlüssel und verwarf `botDifficulty` **stillschweigend**, sodass alle Bots auf dem Standard Zen blieben. Es gab keine Fehlermeldung, der Aufruf lief einfach ins Leere
- Beide Solo-Modi nutzen jetzt die neue Methode `setAllBotsDifficulty()`, die ausdrücklich für das serverseitige Setup gedacht ist (ohne die Lobby-Sperre, die in der Challenge sonst jede Änderung verweigert). Sie merkt sich die Stufe außerdem für **später aufgefüllte** Bots - der Server füllt den Tisch erst nach dem Setzen
- Veraltete Fehlermeldung berichtigt: Sie nannte beim Änderungsversuch in der Challenge noch „Zen-Meister für alle"

### Added
- Zwei Tests: Nach dem Setup spielen in Challenge **und** Tutorial alle Bots nachweislich auf „mittel" - auch in der Ansicht, die der Client bekommt. Ein zweiter Test hält die Ursache fest, dass der alte Hausregel-Weg die Stufe **nicht** ändert

## [2.3.0] - 2026-08-08

### Geändert
- Abhängigkeiten aktualisiert (wöchentlicher automatischer Check): pg 8.22.0→8.23.0

## [2.2.0] - 2026-08-08

### Added
- **Fortschritt über Partien hinweg** - drei Ebenen, alle optional:
  - **Tagesaufgaben:** drei aus dem UTC-Datum geseedete Aufgaben, weltweit für
    alle gleich (wie das Challenge-Deck). Stehen auf dem Startbildschirm mit
    Fortschrittsbalken, werden nach jeder beendeten Partie ausgewertet und
    melden sich bei Erfüllung. Zehn Aufgabentypen im Pool
  - **Erfolge-Galerie:** Die 13 Abzeichen blitzten bisher einmal am Partieende
    auf und waren danach unsichtbar. In der Statistik gibt es jetzt eine
    Vitrine mit ALLEN Abzeichen - verdiente mit Datum, gesperrte mit
    Fortschritt („Damenjägerin 4/10")
  - **Stufe & Saison-Rangliste:** Erfahrung pro beendeter Partie, eine Stufe
    und eine Monats-Rangliste. Hängt am KONTO (nicht am Gerät) und steht im
    Konto-Fenster. Erfahrung gibt es fürs **Beenden**, nicht nur fürs Gewinnen;
    ein negativer Endstand kostet nie Erfahrung
  Die Auswertung ist eine reine Funktion über den fertigen Partie-Datensatz
  (`game/Progression.js`) - die Engine bekommt keine Fortschritts-Haken in den
  Spielablauf. Ohne Konto laufen Aufgaben und Vitrine trotzdem (namensbasiert
  wie die übrige Statistik); im öffentlichen Modus bleibt beides aus
- **Favicon.** Jeder Seitenaufruf endete mit einem 404 auf `/favicon.ico`, weil
  kein Icon deklariert war. Jetzt ein lokales SVG (plus PNG-Rückfall) - kein
  Download, Hotspot-Betrieb unberührt
- **Warnung bei halber SMTP-Konfiguration.** Fehlt `PIKDAME_SMTP_USER`/`PASS`
  oder `PIKDAME_MAIL_FROM`, wird ohne AUTH bzw. als `noreply@localhost`
  gesendet - beides lehnen praktisch alle Anbieter ab. Der Server sagt das
  jetzt beim Start (`[mail] WARNUNG: …`) statt Stunden später über eine
  Provider-Fehlermeldung

### Changed
- **Tages-Challenge läuft gegen MITTLERE Bots statt gegen Zen.** Das
  Erklär-Fenster versprach seit jeher „drei mittlere Bots", der Server setzte
  aber `zen` - mit den trainierten ONNX-Modellen ist mittel als Tagesaufgabe
  fordernd genug
- **Produktions-Stack: der Mailserver steht nur noch an EINER Stelle.**
  `PIKDAME_SMTP_RELAY_HOST` speist jetzt sowohl das socat-Ziel des
  Egress-Proxys als auch den Zertifikatsnamen, gegen den der App-Container
  prüft. Vorher waren das zwei fest verdrahtete Kopien derselben Tatsache:
  Anbieter wechseln und die TLS-Prüfung lief still gegen den alten Namen.
  Alle SMTP-Werte sind zusätzlich aus der `.env` überschreibbar, und der
  direkte Weg ohne Proxy ist dokumentiert (eine Zeile `.env` + eine Zeile
  `networks:`)

### Fixed
- **„Weiter" / „Neue Partie" steht wieder im Bild.** Seit der Zeitleiste mit
  den Schlüsselmomenten war die Ergebniskarte höher als der Bildschirm - der
  eine Knopf, den jeder Spieler braucht, war der einzige, für den man scrollen
  musste (auf dem iPhone UND auf 1440×900). Die Karte scrollt jetzt nur noch
  im Inhaltsbereich, die Aktionsleiste ist fest angeheftet; eine Verlaufskante
  zeigt an, dass oben noch mehr steht
- **„Spiel starten" ist in der Lobby ohne Scrollen erreichbar.** Auf dem
  Telefon lag die Hauptaktion unter Code-Banner, Spieleranzahl, Sitzordnung
  und Hausregeln - vier Abschnitte zwischen Ankommen und Starten. Die
  Hauptaktionen sitzen jetzt in einer angehefteten Leiste am unteren Rand,
  die Abschnitte behalten ihre Lesereihenfolge

## [2.1.0] - 2026-08-08

### Added
- **35 neue Sprüche zum Rundenstart** (jetzt 87 statt 52) - weiterhin aus Geber
  und Rundennummer geseedet, damit alle am Tisch denselben Spruch lesen. Ein
  Vertragstest prüft ab sofort, dass jeder Eintrag ein sauberes Deutsch/Englisch-
  Paar ist und kein Spruch doppelt vorkommt
- **`/statusz` nennt den Mail-Treiber** (`"mailDriver": "smtp"` oder `"log"`).
  Damit lässt sich ohne Shell auf dem Server beantworten, ob der Container die
  `PIKDAME_SMTP_*`-Variablen überhaupt gesehen hat
- Neue Tests: Fehlversand-Fallback des Mailers, Durchreichung der Mail-
  Konfiguration in den Compose-Dateien und ein Browser-naher Test (jsdom) für
  das Scroll-Verhalten des Kartenfächers
- **Mail-Doku berichtigt** (`docs/admin/mail.md`): Die dort abgedruckten
  Log-Zeilen gab es so nie im Code - beim Suchen nach `--- MAIL (Log-Fallback`
  oder `Mail verschickt an …` findet man nichts. Jetzt stehen die echten
  `[mail]`-Zeilen drin, dazu ein Abschnitt über das Durchreichen der Variablen
  in den Container und die `mailDriver`-Abfrage über `/statusz`

### Changed
- **Die einfachen Compose-Stacks reichen die Mail-Konfiguration aus der `.env`
  durch** (`PIKDAME_BASE_URL`, `PIKDAME_SMTP_*`, `PIKDAME_MAIL_FROM`). Bisher
  standen diese Zeilen nur als Kommentar in `docker-compose.yml` und
  `docker-compose.ghcr.yml` - wer sie in die `.env` schrieb, bekam sie nie in
  den Container, und die Registrierung meldete weiter „kein Mailserver".
  Nicht gesetzte Variablen bleiben leer, der Log-Fallback ändert sich nicht.
  Der Produktions-Stack bleibt unverändert am Egress-Proxy

### Fixed
- **Registrierung meldet nicht mehr „noch kein Mailserver eingetragen", wenn
  einer eingetragen ist.** Jede nicht zugestellte Mail wurde als „nicht
  konfiguriert" gemeldet - auch die, bei der der SMTP-Server erreichbar war und
  den Versand abgelehnt hat. Es gibt jetzt drei Meldungen: zugestellt, Versand
  fehlgeschlagen (mit Hinweis auf das Server-Log) und kein Mailserver
- **Ein fehlgeschlagener Versand verschluckt den Bestätigungslink nicht mehr.**
  Bei konfiguriertem, aber fehlerhaftem Mailserver stand nur die Fehlermeldung
  im Log - das Konto existierte und konnte nie bestätigt werden. Der Mailtext
  landet jetzt wie im Log-Fallback im Server-Log
- **Der Kartenfächer springt nicht mehr zur frisch gezogenen Karte zurück.**
  Bei einer scrollbaren Hand (ab 16 Karten) zog jeder Neuaufbau der Anzeige die
  gezogene Karte wieder in die Mitte - Scrollen nach links oder rechts war
  praktisch unmöglich. Der Sprung passiert jetzt nur noch nach dem **Aufnehmen
  des Ablagestapels** (wo viele Karten auf einmal dazukommen) und dort genau
  einmal. Der Glow der gezogenen Karte bleibt unverändert

## [2.0.0] - 2026-08-08

Oberflächen-Überarbeitung. Die Spielregeln, das Protokoll und die Sitzungs-
Snapshots sind unverändert - laufende Partien überleben das Update.

### Added
- **Echtes Icon-Set statt Emoji.** Die gesamte Bedienoberfläche (Kopfzeile, Lobby-Knöpfe, Einstellungen, Ergebnis-Fenster) nutzt jetzt Strich-Icons, die inline im HTML liegen: Sie nehmen die Theme-Farbe an, sitzen auf der Schriftlinie und sehen auf jedem iOS-Stand gleich aus. Emoji bleiben dort, wo sie **Inhalt** sind - Bot-Gesichter, Reaktionen, Abzeichen. Kein Download, der Hotspot-Betrieb bleibt unberührt
- **Einstellungen im Spiel als eigenes Fenster** mit beschrifteten Zeilen statt acht 36-px-Symbolen in der Kopfzeile. Jede Zeile nennt ihren Zustand („Sound & Vibration – An"), jede ist 44 px hoch
- **Erscheinungsbild im Spiel umschaltbar:** Die Themen-Auswahl gibt es jetzt auch in den Spiel-Einstellungen, nicht mehr nur in der Lobby. Beide Reihen bleiben synchron
- **Kartenanzahl über der eigenen Hand**, mittig zwischen Einklapp-Pfeil und Sortierung - bei 15 überlappenden Karten ist sie nicht abzählbar, entscheidet aber, ob man noch rauskommt
- **Schrift- und Bedienelement-Skala** als CSS-Variablen (`--fs-*`, `--tap-min`, `--ctl-h`). Vorher standen in derselben Knopfreihe 17 px, 15,3 px, 13,6 px und 12,24 px nebeneinander
- **Startbildschirm mit Karten-Motiv:** drei aufgefächerte Karten mit der ♠Q statt nur des Schriftzugs - der erste Blick sagt jetzt „Kartenspiel" statt „Formular"
- **Rundenende nennt den Sieger im Klartext** („Erika gewinnt die Runde") mit der Rundenpunktzahl groß darunter. Vorher war der Sieger nur eine grüne Tabellenzeile - und weil gewinnt, wer **rausgeht**, stand die höchste Zahl oft bei jemand anderem, was wie ein Anzeigefehler aussah
- **Fortschrittsbalken bis 1000 pro Spieler** im Rundenergebnis: Wie eng die Partie steht, war aus der Punktetabelle allein nie ablesbar
- **Spielende stellt den Sieger nach oben.** „Maria gewinnt das Spiel!" stand als normale Textzeile UNTER den vier Punktezeilen - der wichtigste Satz des Bildschirms, und man musste erst an allem anderen vorbeilesen. Jetzt Kopfzeile mit Krone und Endpunktzahl
- **ONNX-Bots ohne Umgebungsvariable:** `PIKDAME_ONNX` ist jetzt dreiwertig - **nicht gesetzt = automatisch** (die gelernten Bots werden benutzt, sobald Laufzeit UND Modelle vorhanden sind), `1` erzwingt sie (mit lauter Meldung, falls das nicht geht), `0` erzwingt die Heuristik. Wo die Laufzeit fehlt - Standard-Image, Hotspot-/CodeApp-Betrieb - bleibt es still bei der Heuristik, dieser Pfad ändert sich nicht
- **Mail-Einrichtung dokumentiert** (`docs/admin/mail.md`): alle `PIKDAME_SMTP_*`-Variablen, Beispiele für STARTTLS/SSL/offenes Relay, der Log-Fallback ohne Mailserver und eine Fehlertabelle
- Neue Vertragstests: jedes Icon muss ein passendes `<symbol>` haben, reine Icon-Knöpfe brauchen einen zugänglichen Namen, Beschriftungen neben einem Icon müssen im eigenen `<span>` stehen, und jede Scroll-Kante muss sowohl gestaltet als auch tatsächlich gesetzt werden

### Changed
- **Joker tragen eine Krone** statt des 🃏-Emojis - in Handkarten, Auslagen und auf dem Ablagestapel, in der Joker-Farbe des jeweiligen Themes
- **Geister-Beschriftung am Joker zeigt in Sätzen nur noch den Wert.** Mit Farbsymbol sah der Joker im Satz aus wie eine echte ♥/♠-Karte; in **Folgen** bleibt das Symbol, weil man die Folge daran liest
- **Spielverlauf ist ein richtiges Fenster** (unten eingeblendet am Telefon, Seitenspalte am großen Bildschirm) mit Titelzeile und Schließen-Knopf, statt eines 240-px-Kastens ohne Überschrift, der hinter den Einstellungen verschwand
- **Einklapp-Knopf der Hand** ist ein Pfeil, der sich dreht - vorher wechselte er zwischen „⌄" und „⌃ 15 Karten" und veränderte dabei Breite und Schriftgröße
- **Punkte-Anzeige färbt sich nach Bedeutung:** Akzentfarbe nur, solange man wirklich vorn liegt, Rot bei negativem Stand, sonst neutral. Vorher stand -245 im selben Grün wie ein Sieg
- **Leerer Bereich zwischen Auslagen und Stapeln** liegt jetzt in einem weichen Lichtkegel - der Platz gehört bewusst den Auslagen, sah aber wie ein Layout-Fehler aus
- Die Reaktions-Leiste schließt sich beim Tippen irgendwo anders
- **Startbildschirm aufgeräumt:** Statistik, Regeln, Konto, Sprache und Einstellungen liegen in EINER Symbolreihe statt in fünf vollbreiten Knöpfen, die genauso schwer wogen wie „Neues Spiel erstellen". Die Themen-Auswahl ist in die Einstellungen umgezogen (Aussehen wählen, bevor man den Namen getippt hat, ist nicht die erste Entscheidung), und „Spiel starten" erscheint erst, wenn es etwas zu starten gibt - vorher stand dort ein ausgegrauter Knopf ohne Funktion
- **Reaktionen am Rundenende schieben nichts mehr herum.** Die Namens-Chips lagen im Textfluss zwischen Überschrift und Reitern - jeder ankommende und wieder verschwindende Chip verschob die Reiterleiste und landete auf ihr. Sie schweben jetzt in der oberen rechten Ecke der Karte
- **Reaktions-Auswahl ist eine Reihe gleich großer runder Ziele** statt sieben grauer Kästchen unterschiedlicher Breite, in der die ♠Q-Reaktion als kleine Spielkarte aus der Reihe fiel
- **Die Sieger-Karte fährt auf und zählt die Punkte hoch** (Krone landet einen Wimpernschlag später). Der Höhepunkt einer Runde bzw. Partie war bisher einfach da. Bei „Bewegung reduzieren" steht die Zahl sofort
- **„Schlüsselmomente" ist eine Zeitleiste** statt Emoji-Sätzen: Rundenchip an der Schiene, Überschrift, Detailzeile und die Punktverschiebung rechts - grün oder rot, je nachdem, ob der Moment geholfen oder wehgetan hat
- **Rundenende: Nebenaktionen liegen unter „Mehr".** Rückblick, Export, Aufgeben und Hauptmenü standen als vier gleichwertige Knöpfe unter „Weiter" - die Hauptaktion musste man suchen
- **Reiter „Ergebnis/Statistik" sind wieder lesbar:** Sie malten mit den Farben des DUNKLEN Tisches auf die helle Ergebniskarte - der inaktive Reiter war praktisch weiß auf weiß. Jetzt ein Segment-Umschalter in Kartenfarben

### Fixed
- **Zeigen auf eine Handkarte verdeckte am PC alle rechten Nachbarn.** Die Karte unter dem Zeiger wurde per `z-index` nach vorn geholt und lag damit genau über deren schmalen Klickstreifen - man musste erst wieder herausfahren, um die nächste Karte zu treffen. Rückmeldung kommt jetzt wie bei der Auswahl über einen kleinen Versatz nach oben; die Stapelreihenfolge bleibt unangetastet (derselbe Fehler war für `.selected` und `.just-drawn` längst behoben, nur `:hover` fehlte). Ein Vertragstest hält das jetzt fest
- **Das Rundenergebnis zeigte bei vier Spielern nur drei Zeilen** - der Sieger wanderte in die Kopfzeile und fiel aus der Liste. Jetzt stehen wieder alle in der Liste, die Fortschrittsbalken sind damit auch vergleichbar
- **Kartenrücken aus den Einstellungen wurde nicht übernommen.** Die Freischalt-Prüfung liest das Spielerprofil, beim Start ist das aber noch nicht geladen - ein freigeschalteter Rücken (Gold, Nachtblau, Joker) galt dadurch bei jedem Laden als gesperrt und fiel still auf „Klassisch" zurück. Die Auswahl selbst war nie weg, nur der Nachziehstapel zeigte sie nicht
- **Hinweis auf eine neue Version ist jetzt ein Banner statt eines 4-Sekunden-Hinweises.** Auf dem iPhone-Startbildschirm liefert ein Neuladen oft wieder dieselbe zwischengespeicherte Fassung - dort steht jetzt sofort das Banner mit dem einzigen wirksamen Weg (App im Umschalter wirklich schließen und neu öffnen), ohne einen Knopf anzubieten, der dort nichts bewirkt
- **Der Bedien-Tipp kam immer wieder.** Er erschien einmal pro eigenem Zug - also 10-15 Mal pro Runde, denselben Satz. Jetzt erscheint er drei Mal und bleibt dann weg; wer ihn erneut sehen will, schaltet die Tipps in den Einstellungen aus und wieder ein
- **Negative Rundenpunkte standen in Grün.** Die Farbe markierte „das bin ich" bzw. den Rundensieger - bei -170 las sich das wie ein Erfolg. Farbe zeigt jetzt ausschließlich das **Vorzeichen** (grün/rot); der eigene Eintrag wird durch eine Akzentlinie am Rand markiert, nicht durch Farbe
- **„Tutorial" war 8 px niedriger als „Challenge".** `#tutorialBtn` trug noch ein `margin-top` aus der Zeit, als die beiden untereinander standen - in der Flex-Reihe fraß das genau diese 8 px. Ein Vertragstest verbietet jetzt ID-Regeln mit Rand/Größe/Farbe für Knöpfe in einer Flex-Reihe (denselben Fehlertyp hatte zuvor `#forfeitBtn`)
- **Kein Weg ins Hauptmenü am Rundenende.** „Hauptmenü" gab es nur nach der ganzen Partie - am Rundenende verdeckt das Ergebnisfenster den Tisch, der Haus-Knopf der Kopfzeile ist also unerreichbar, und es blieb nur „Nächste Runde" oder die ganze Partie aufgeben. Der Tisch läuft weiter und der Spiel-Code holt einen zurück, das Verlassen ist hier also gefahrlos. Am **Spielende** klappt der „Mehr"-Bereich zudem von selbst auf, weil „Weiter" dort nicht mehr der naheliegende Schritt ist
- **„Spiel aufgeben" im Ergebnisfenster verlor sein Icon**, sobald eine Abstimmung lief: Die Beschriftung wurde als Ganzes überschrieben. Der Vertragstest dagegen erkennt diesen Fall jetzt auch, wenn das Element vorher in einer Variablen zwischengelagert wurde
- **Kleine Bedienelemente haben ein 44-px-Tastfeld** (Ablage-Lupe, Hand-Werkzeugleiste), ohne dass sich ihre gezeichnete Größe ändert
- **Kopfzeile lief am iPhone über:** Das Zahnrad klappte acht Symbole in die Kopfzeile - Einstellungs- und Pause-Knopf wurden aus dem Bild geschoben und der Tisch wurde scrollbar. Die Kopfzeile trägt jetzt drei Knöpfe, alle 44 px (Apple-Mindestmaß)
- **Auslagen bekommen Verlaufskanten nach oben und unten** - bisher nur nach unten; eine oben abgeschnittene Reihe sah wie ein Zeichenfehler aus
- **Karten der eigenen Hand kamen dem Fortschrittsbalken bis auf 3 px nahe** und wirkten, als lägen sie darauf. Der Fächer-Überhang steckt jetzt im Kasten
- „Spiel aufgeben" war in den Einstellungen grau statt rot: eine ID-Regel aus der alten Kopfzeile stach die neue Klasse aus

## [1.93.1] - 2026-08-08

### Fixed
- **Große Hand am iPhone: die Verlaufskanten fehlten seit v1.70.0.** Ab 16 Karten (nach einer Stapelaufnahme) scrollt die Hand seitlich - die dezenten Kanten, die zeigen, auf welcher Seite noch Karten liegen, blieben aber aus. Die Funktion dahinter war in v1.70.0 versehentlich mitgelöscht worden, die Aufrufstelle blieb stehen; bei jedem Neuaufbau der Hand flog dadurch ein Fehler, der den Rest der Layout-Routine abbrach - deshalb wurde auch die **frisch gezogene Karte nicht mehr ins Bild geholt**. Am iPhone besonders ärgerlich, weil Safari die Scrollleiste im Ruhezustand ausblendet und die Kanten damit der einzige Hinweis aufs seitliche Scrollen sind
- **Eine Einblendung konnte das Rundenergebnis verdecken:** Hinweise liegen mittig und über allen Fenstern. Stand noch ein Tipp auf dem Schirm, wenn das Rundenende aufging, lag er quer über den Punktezeilen. Eine offene Einblendung verschwindet jetzt, sobald sich ein Fenster öffnet; danach ausgelöste Hinweise (Server-Fehler, Warnungen) erscheinen weiterhin darüber
- **„Pik Dame abwerfen?": die beiden Knöpfe waren verschieden groß und gegeneinander versetzt.** Der Dialog benutzte die Knopfreihe aus der Lobby, deren Regeln nur den Abbrechen-Knopf treffen - „Ja, abwerfen" blieb dadurch schmaler und höher und saß 8px über „Abbrechen". Die Reihe hat jetzt eine eigene Klasse, die alle Knöpfe gleich bemaßt

## [1.93.0] - 2026-08-08

### Added
- **Wochenwertung im Challenge-Fenster:** Neben „Heute führt" stehen jetzt die drei Besten der laufenden Woche. Die Wertung selbst gab es längst (beste **fünf von sieben** Tagen, damit ein verpasster Tag die Woche nicht ruiniert und Regelmäßigkeit mehr zählt als ein einzelner Glückstreffer) - sie war bisher nur nach einer beendeten Partie zu sehen, nicht vor dem Start

### Fixed
- **Zwei Pik Damen in einem Zug: Meldung sagte 100 statt 200 Punkte** (Spieler-Report): Die Ankündigung brach nach der ersten gefundenen Dame ab. Die **Wertung war immer korrekt** - nur die Einblendung zählte nicht weiter. Jetzt werden alle im selben Zug ausgelegten Pik Damen zusammengezählt („♠♠ BEIDE PIK DAMEN! ♠♠ - Du sicherst dir 200 Punkte!"); der seltene Fall, dass zwei verschiedene Spieler gleichzeitig eine legen, wird ebenfalls sauber benannt
- Der Rauchtest prüft die 200er-Meldung; gegengeprüft mit dem alten Verhalten, das dabei wortwörtlich das gemeldete Fehlerbild erzeugt

## [1.92.0] - 2026-08-08

### Geändert
- Abhängigkeiten aktualisiert (wöchentlicher automatischer Check): ws 8.21.1→8.21.3

## [1.91.0] - 2026-07-31

### Changed
- **In Tages-Challenge und Tutorial übernimmt nie ein Bot deinen Platz.** Bisher galt auch dort die normale Regel: Wer sich trennt (App minimiert, Anruf, Bildschirmsperre), dessen Platz übernahm nach 75 Sekunden ein Bot. Für eine Bestenliste ist das wertlos - und im Tutorial hätte der Lernende beim Zurückkommen ein fremdes Spiel vorgefunden
- **Stattdessen: 90 Sekunden Pause.** Trennt sich der Mensch in einem dieser Modi, pausiert das Spiel und wartet. Wer rechtzeitig zurückkommt, spielt einfach weiter
- **Danach: Abbruch ohne Wertung.** Bleibt die Rückkehr aus, wird das Spiel abgebrochen - **keine Punkte, keine Statistik, kein Eintrag in der Bestenliste**, und die Sitzung wird serverseitig entfernt, ist also auch über den Code nicht wiederaufnehmbar. Technisch bewusst über einen eigenen Weg statt über das reguläre Rundenende: Wertung und Speicherung hängen genau daran und werden so gar nicht erst ausgelöst
- Wer nach dem Abbruch zurückkehrt, bekommt eine klare Ansage statt einer stummen Fehlermeldung, und der „Weiterspielen"-Knopf verschwindet

### Added
- Drei Tests: Solo-Modi geben den Platz **auch weit nach** der normalen Übernahmefrist nicht an einen Bot; die Pause meldet eine Frist von ~90 Sekunden und der Abbruch beendet **keine** Runde (damit keine Wertung); ein normales Mehrspieler-Spiel übergibt weiterhin an einen Bot, damit der Tisch nicht stehenbleibt

## [1.90.0] - 2026-07-31

### Added
- **Tutorial spielt jetzt auf einem festen Lehr-Deck:** Bisher lief es auf einem zufälligen Spiel - ob überhaupt ein Satz, ein Joker oder die Pik Dame auftauchte, entschied das Mischglück. Der Seed ist jetzt fest und wurde per Suchskript so ausgewählt, dass die Starthand alles Wichtige zeigt: **vier Dreien** (sofortiger erster Satz), **drei Damen inklusive der Pik Dame** (auslegen bringt +100 statt −100) und **genau einen Joker**. Der Lernende **beginnt** außerdem die Runde, und es gibt keinen Zugtimer
- **Ziel-Markierungen (nur im Tutorial):** Der Hinweis markiert jetzt nicht nur die Karten, sondern auch das **Ziel** der Aktion - den Nachziehstapel beim Ziehen, den Abwerfen-Knopf am Zugende. Karte plus Ziel erzählt den ganzen Zug statt nur die halbe Aktion
- **Zwei neue geführte Schritte:** „Lege die drei Damen aus" (der beste Moment, den Unterschied zwischen +100 und −100 zu zeigen) und „Beende den Zug mit Abwerfen", sobald keine Kombination mehr in der Hand steckt
- **Fehler als Lehrmomente:** Lehnt der Server im Tutorial einen Zug ab, folgt kurz darauf die **Regel dahinter** in einfachen Worten - etwa warum die Ablagekarte nicht genommen werden darf, wenn danach nichts zum Abwerfen übrig bliebe
- **Fortschritts-Checkliste:** Neuer Knopf „Fortschritt" im Hinweis-Banner zeigt alle Lernschritte mit ✅/⬜ und einem Zähler

### Technisch
- Die Bots spielen im Tutorial auf **mittlerer** Stufe: Die Anfänger-Stufe würfelt beim Abwurf, damit wäre der Ablauf nicht reproduzierbar
- Ein Test nagelt die Lehrhand fest (Satz, drei Damen mit Pik Dame, genau ein Joker, Lernender beginnt) - ändert jemand den Seed, schlägt er an, weil die Tutorial-Texte konkrete Karten nennen
- Rauchtest prüft die Ziel-Markierung am Ziehstapel; ein Vertragstest hält fest, dass sie **ausschließlich** bei aktivem Tutorial gesetzt wird und es genau eine Stelle im Code gibt, die sie setzt

## [1.89.0] - 2026-07-31

### Changed
- **„Spiel aufgeben" ist umgezogen** (Nutzer-Report: lag direkt unter „Abwerfen"): Eine endgültige Aktion gehört nicht neben einen Knopf, der in jedem Zug gedrückt wird. Der Aufgeben-Knopf sitzt jetzt in der Kopfleiste hinter dem ⚙️-Zahnrad, bei den übrigen seltenen Aktionen - ein bewusster Tipp entfernt und am anderen Ende des Bildschirms. Läuft eine Abstimmung, zeigt er weiterhin den Stand („🏳️ 1/2"), und der Hinweis-Toast beim Vorschlag bleibt unverändert
- Der Rauchtest stellt sicher, dass der Knopf **nicht** in der Handleiste liegt - gegengeprüft, indem er testweise zurückgeschoben wurde

### Documentation
- Kommentar im Server berichtigt: Die Tages-Challenge spielt gegen **drei Zen-Bots** (fest eingestellt), nicht gegen „medium"

### Added
- **Determinismus-Test für die Tages-Challenge:** Gleiches Datum ⇒ identische Hand, identische Ablagekarte, identische Stapelgrößen; anderer Tag ⇒ andere Hand. Hält ausdrücklich fest, dass die Challenge nie für einen manuellen Schnitt anhält

## [1.88.3] - 2026-07-31

### Fixed
- **Einstellungs-Menü war trotz Korrektur weiter unlesbar** - mein Fehler beim letzten Release: Der alte Stil-Block blieb **zusätzlich** in der Datei stehen, und zwar *hinter* dem neuen. Bei gleicher Spezifität gewinnt die spätere Regel, also galt weiterhin weiße Schrift auf weißer Karte. Das Duplikat ist entfernt; die korrigierten Farben greifen jetzt wirklich
- Der CSS-Vertragstest hat das nicht bemerkt, weil er nur das **erste** Vorkommen prüfte - genau das falsche. Er stellt jetzt sicher, dass der Abschnitt **genau einmal** existiert, und prüft alle Vorkommen; gegengeprüft mit einem künstlich eingefügten Duplikat

### Added
- **Marken-Ausnahme zur Lizenz** (`BRAND.md`, Verweis in `LICENSE` und `README`): Der Quellcode bleibt MIT-lizenziert, aber **Name, Studio-Zeichen und Vorspann-Animation sind ausdrücklich ausgenommen** - nötig, weil das Zeichen von Code gezeichnet wird, der in den MIT-Dateien mitgeliefert wird. Ausdrücklich weiterhin erlaubt: forken, ändern, betreiben, die Herkunft nennen („ein Fork von Pik Dame") und unveränderte Bildschirmfotos. Nicht erlaubt ohne Erlaubnis: das Zeichen oder den Namen als eigene Produkt-Identität führen oder eine geänderte Fassung damit veröffentlichen. An den Stellen im Quelltext, wo die Marke steckt, steht jetzt ein Hinweis

## [1.88.2] - 2026-07-31

### Fixed
- **Einstellungs-Menü war unlesbar und schlecht gesetzt** (Foto-Report): Die Auswahlfelder zeigten weiße Schrift auf weißer Fläche. Grund: Overlay-Karten sind in **jedem** Theme hell, ich hatte für die Bedienelemente aber die Farben des dunklen Tisches genommen. Jetzt durchgehend Karten-Farben - dunkler Text, dezent getönte Flächen, der Schalter mit weißem Knopf und Akzentfarbe im eingeschalteten Zustand
- **Layout aufgeräumt:** Bedienelemente behalten ihre Breite, dadurch bricht die Beschriftung nicht mehr neben ihr Symbol um („🎴" stand über „Kartenrücken"); der Kartenrücken-Knopf ist kompakt statt bildschirmbreit; „Studio-Logo beim Start" heißt jetzt schlicht „Studio-Logo", der Zusatz steht in der Erklärzeile
- **Erklärzeilen gehören sichtbar zu ihrer Zeile:** Sie standen bisher unter der Trennlinie und wirkten wie eine Einleitung zum nächsten Punkt - jetzt sitzen Zeile und Erklärung im selben Block, die Trennlinie kommt danach

### Added
- **CSS-Vertragstest für Overlay-Karten:** Bedienelemente in Overlays dürfen nicht mit den Farben des dunklen Tisches (`--text`, `--glass-strong`) gemalt werden - genau dieser Griff hatte die weiße Schrift auf weißem Grund erzeugt. Gegengeprüft: Mit den alten Farben schlägt der Test an

## [1.88.1] - 2026-07-31

### Fixed
- **Sprachwechsel ließ den „Weiterspielen"-Knopf in der alten Sprache stehen** (Nutzer-Report): Seine Beschriftung enthält den Spiel-Code und wird deshalb im Code erzeugt statt aus der Übersetzungstabelle geholt - gesetzt wurde sie aber nur einmal, beim Eintreffen der Sitzungsmeldung. Ein späterer Sprachwechsel fasste sie nicht mehr an. Jetzt wird sie beim Umschalten neu erzeugt; dasselbe gilt für die Auswahlfelder im Einstellungs-Menü und den Kartenrücken-Knopf, die aus demselben Grund hätten hängenbleiben können
- Der Rauchtest schaltet jetzt wirklich zwischen Deutsch und Englisch um und prüft, dass der Knopf folgt **und** den Spiel-Code behält - gegengeprüft: ohne die Auffrischung bleibt „↩️ Weiterspielen (AQM93Q)" im englischen Modus stehen

### Changed
- **Handbuch-Menü (readthedocs) eindeutig gemacht:** Jede Rubrik hieß bisher genauso wie ihr erster Eintrag („ADMIN MANUAL" → „Admin manual"), was wie eine Dopplung aussah. Die Rubrik benennt jetzt den Bereich, der Eintrag die Seite („Admin manual" → „Overview"); die Einstiegsrubrik heißt „Start here" statt wie ihre eigene Seite

## [1.88.0] - 2026-07-31

### Changed
- **Eigenes Einstellungs-Menü:** Anzeigegröße, Studio-Logo, Kartenrücken und Debug-Ansicht sind aus der Lobby-Werkzeugleiste in ein Menü hinter **⚙️ Einstellungen** umgezogen - untereinander, mit **Auswahlfeldern** und einem **Schalter** statt durchklickbarer Knöpfe. Der aktuelle Wert ist damit sofort ablesbar, statt sich erst beim Durchtippen zu zeigen; alle Bedienelemente sind mindestens 44 px hoch
- Kurze Erklärzeilen im Menü: „Automatisch" beim Studio-Logo folgt der Systemeinstellung „Bewegung reduzieren", die Debug-Ansicht ist als Werkzeug für die Fehlersuche gekennzeichnet

### Documentation
- **README:** Abzeichen-Zahl von 8 auf **13** berichtigt, „drei Themes" auf **fünf** (inklusive hellem Küchentisch), Tages-Challenge samt Wochenwertung, freischaltbare Kartenrücken und Studio-Vorspann ergänzt; Regeltabelle um die Aufnahme-Beschränkung und die Joker-Beschriftung erweitert
- **CLAUDE.md:** **Sachfehler behoben** - dort stand, bei leerem Ziehstapel werde die Ablage neu gemischt. Das Gegenteil ist der Fall (es wird nie neu gemischt; wer die oberste Ablagekarte nicht nehmen kann, beendet die Runde). Ergänzt: die Aufnahme-Beschränkung aus 1.85.2, die Hausregel-Bindung der „Hand aus"-Verdopplung, der Studio-Vorspann samt seiner Startreihenfolge, der Terraform-Ordner, der wöchentliche Abhängigkeits-Workflow und die Kartenerhaltungs-Garantie als Testdisziplin
- **SECURITY.md:** Härtung des bereitgestellten Servers ergänzt (Cloud-Firewall vor dem Host, Schlüssel-only-SSH, fail2ban über das systemd-Journal, automatische Sicherheits-Updates, Dockge nur per SSH-Tunnel), dazu der wöchentliche Abhängigkeits-Workflow und das Double-Opt-in der Konten
- **Handbuch (readthedocs):** Zug-Beschreibung um die Aufnahme-Beschränkung ergänzt, Bot-Stufen präzisiert

## [1.87.2] - 2026-07-31

### Fixed
- **Beim Start blitzte kurz die Lobby auf, bevor der Vorspann kam:** `client.js` wird am Ende der Seite geladen - die Lobby war also längst gezeichnet, als das Skript den Vorspann einblendete. Der Vorspann liegt jetzt **von der ersten Bildschirmausgabe an** über allem (per CSS statt per Skript). Ein winziges Skript im Seitenkopf entscheidet noch vor dem ersten Bild, ob er überhaupt gezeigt wird - sonst hätte umgekehrt bei jedem weiteren Laden derselben Sitzung kurz das Logo aufgeblitzt. Zusätzlich eine Notbremse in CSS: Sollte das Skript ausfallen, verschwindet der Vorspann trotzdem nach 9 Sekunden

### Changed
- **Grüner Rahmen jetzt auch bei Joker-Auswahlen:** Die Vorschau markierte Auslagen nur, wenn kein Joker ausgewählt war - der seit 1.87.1 gültige Zug (Joker + Bube♦ an 7♦-8♦-9♦) sah dadurch unmöglich aus, obwohl er funktionierte. Die Vorschau spiegelt jetzt dieselbe Suche wie der Server: alle Reihenfolgen, alle Joker-Plätze, Ergebnisse reihenfolgeunabhängig verglichen. Markiert wird **nur bei genau einem** möglichen Ergebnis - bei echter Mehrdeutigkeit bleibt der Rahmen aus, weil der Server dann ohnehin nachfragt
- Der Rauchtest wählt die beiden Karten im DOM wirklich aus und prüft die Markierung; gegengeprüft mit der alten Regel, die dabei korrekt durchfällt

## [1.87.1] - 2026-07-30

### Changed
- **Joker beim Mehrfach-Anlegen: eindeutige Fälle werden jetzt selbst erkannt** (Spieler-Report): Wer an eine Folge 7♦-8♦-9♦ gleichzeitig einen **Joker und den Buben♦** anlegt, meint zwangsläufig Joker = 10♦ - trotzdem kam bisher die Rückfrage „Joker bitte einzeln anlegen". Der Grund: Der Joker allein wäre mehrdeutig (6♦ unten oder 10♦ oben), und geprüft wurde nur die einzelne Karte. Jetzt durchsucht das Spiel **alle Reihenfolgen und alle Joker-Plätze** der gesamten Auswahl; bleibt genau ein Ergebnis übrig, wird es ohne Nachfrage gelegt
- Gefragt wird nur noch bei **echter** Mehrdeutigkeit - etwa Joker + 6♦ an 7♦-8♦-9♦, wo sowohl 5♦-6♦-7-8-9 als auch 6♦-7-8-9-10♦ herauskommen kann. Die Meldung nennt jetzt auch den Grund
- Verschiedene Reihenfolgen mit **demselben** Ergebnis gelten ausdrücklich nicht als mehrdeutig (zwei Zehnen an einen Satz sind egal in welcher Folge dasselbe) - das hätte sonst funktionierende Züge blockiert, was ein Bestandstest sofort aufgedeckt hat

## [1.87.0] - 2026-07-30

### Added
- **Studio-Vorspann „Flodex Interactive":** Beim Öffnen der App wirbeln fünf Klingen herein und rasten zum Ring zusammen; danach steigt der Schriftzug langsam auf. Der Vorspann läuft **einmal pro Sitzung**, Antippen überspringt ihn sofort
- **Einstellung „🌀 Studio-Logo"** in den Lobby-Werkzeugen mit drei Stufen: **Automatisch** (folgt der Systemeinstellung „Bewegung reduzieren"), **Voll** (immer der volle Wirbel) und **Aus** (kein Vorspann). Wer die Bedienungshilfe aktiviert hat, bekommt standardmäßig eine ruhige Fassung, in der die Klingen nur nacheinander aufblenden - kann aber bewusst auf „Voll" stellen

### Technisch
- Der zweite Teil des Vorspanns (Einrasten, Schriftzug) hängt am **tatsächlichen Ende** der Klingen-Animation statt an ausgerechneten Zeitpunkten - feste Verzögerungen und laufende Animationen sind zwei getrennte Uhren und driften auf langsamen Geräten auseinander
- Zwei Sicherheitsnetze: Bleibt das Fertig-Signal aus, startet der zweite Teil per Zeitschaltung; und der Vorspann verschwindet in **jedem** Fall nach spätestens 8 Sekunden. Er kann das Spiel also nie blockieren, auch nicht bei abgeschalteten Animationen
- Der Rauchtest prüft, dass der Vorspann startet **und** sich durch Antippen beenden lässt; gegengeprüft, indem der Start testweise lahmgelegt wurde - der Test schlägt dann korrekt an

## [1.86.1] - 2026-07-29

### Fixed
- **„Hand aus" versprach eine Verdopplung, die nicht stattfand** (Spieler-Report, betraf Tages-Challenge und normales Spiel gleichermaßen): Die Doppelwertung ist eine **optionale Hausregel** („Hand aus zählt doppelt", standardmäßig aus) - Ergebnis-Notiz **und** Spielprotokoll behaupteten sie aber unabhängig davon. Die Wertung selbst war immer korrekt: Ohne aktive Regel wurde nie verdoppelt, die Anzeige log also schlicht. Jetzt erscheint die Notiz nur bei aktiver Regel, und das Protokoll meldet ohne Regel nur noch die Leistung selbst („Hand aus! X hat die komplette Hand in einem Zug ausgelegt.") - ohne Punktversprechen. Die Leistung bleibt in Rekorden, Abzeichen und Schlüsselmomenten weiterhin gewürdigt
- Abgesichert in beide Richtungen: ein Test beweist, dass das Protokoll die Verdopplung nur bei aktiver Regel erwähnt **und** die Rundenwertung dann tatsächlich genau doppelt so hoch ist; der Rauchtest prüft denselben Rundenzustand mit beiden Regelständen im DOM. Beide wurden gegen den fehlerhaften Stand gegengeprüft und lehnen ihn ab

## [1.86.0] - 2026-07-29

### Geändert
- Abhängigkeiten aktualisiert (wöchentlicher automatischer Check): jsdom 30.0.0→30.0.1

## [1.85.2] - 2026-07-28

### Changed
- **Die Abwurfpflicht gilt jetzt ausnahmslos** (Regelentscheidung vom Tisch): Die oberste Ablagekarte darf **nicht mehr aufgenommen werden, wenn das anschließende Pflicht-Legen die ganze Hand verbrauchen würde** - danach bliebe keine Karte zum Abwerfen übrig. Bisher ließ genau dieser Zwang eine Ausnahme zu, sodass man ohne Abwurf ausmachen konnte. Statt die Ausnahme beim Legen zu erlauben, wird nun die Aufnahme verboten: Die Sackgasse entsteht gar nicht erst. Erlaubt bleibt die Aufnahme, wenn noch ein Reststapel folgt (der kommt ohnehin auf die Hand), wenn die Karte an eine eigene Auslage passt (kostet keine Handkarte) oder wenn eine Kombination existiert, die mindestens eine Handkarte verschont
- Die Regel gilt einheitlich an allen drei Stellen, die über Aufnehmbarkeit entscheiden: bei der Aufnahme selbst, beim Hinweis „Nachziehstapel leer - du kannst aber aufnehmen" und bei der Patt-Erkennung. Ein Zug, den es nicht mehr gibt, zählt damit auch nicht mehr als verbleibende Möglichkeit
- Der Regeltext in der App (deutsch und englisch) benennt die Einschränkung ausdrücklich; die dort seit jeher stehende Zusage „mindestens eine Karte bleibt fürs Abwerfen" stimmt jetzt auch technisch
- **Gemessen** (150 Partien, 1022 Runden): Rundenenden ohne Abwurf **0,0 %** (vorher vereinzelt), Patt-Quote unverändert **4,0 %** (Referenzwert 4,3 %) - die Regel greift selten (2 abgelehnte Aufnahmen), ändert also den Spielfluss nicht spürbar. Bots fallen bei abgelehnter Aufnahme sauber auf den Nachziehstapel zurück

## [1.85.1] - 2026-07-28

### Fixed
- **Karten konnten sich verdoppeln - eine Pik Dame tauchte dreimal auf** (Spieler-Report aus der Tages-Challenge): Die Zug-Planung der Bots schrieb ihren Arbeitsstand in die übergebenen Auslagen zurück, um Folgekarten korrekt zu prüfen. Beim Abwägen „Ablagestapel aufnehmen oder nicht?" bekam sie jedoch die **echten** Tisch-Auslagen und rechnete gleichzeitig mit einer gedachten Hand, die den **kompletten Ablagestapel** enthielt. Dadurch landeten Karten in echten Auslagen, ohne die Hand oder die Ablage je zu verlassen - sie existierten doppelt. Die Planung arbeitet jetzt grundsätzlich auf Kopien (abgesichert an der Wurzel, also für alle heutigen und künftigen Aufrufer), und der betroffene Aufrufer übergibt zusätzlich selbst nur noch Kopien
- **Wichtig: Das betraf das reguläre Spiel genauso** - der Fehler war nicht challenge-spezifisch, die Challenge machte ihn nur reproduzierbar sichtbar

### Added
- **Kartenerhaltungs-Test als dauerhafte Garantie:** Zwei neue Tests spielen vollständige Partien durch - eine mit Challenge-Deck (geseedet), eine regulär - und prüfen **nach jedem Zug**, dass die Menge aller Karten im Spiel exakt dem 110-Karten-Deck entspricht; zusätzlich wird ausdrücklich zugesichert, dass nie mehr als zwei Pik Damen gleichzeitig existieren. Ein dritter Test hält die Fehlerursache fest: Die Bot-Planung darf die ihr übergebenen Auslagen nicht verändern. Alle drei wurden gegen den fehlerhaften Stand gegengeprüft und lehnen ihn ab

## [1.85.0] - 2026-07-28

### Geändert
- Abhängigkeiten aktualisiert (wöchentlicher automatischer Check): jsdom 29.1.1→30.0.0

## [1.84.4] - 2026-07-26

### Fixed
- **„Neu gezogen"-Markierung war praktisch unsichtbar** (Foto-Report, in jedem Farbmodell): Der Glow klang in `--accent-soft` aus - einer Farbe mit rund 28 % Deckkraft - und war nach dem kurzen Aufblitzen kaum noch zu erkennen. Die frisch gezogene Karte trägt jetzt dauerhaft denselben kräftigen Akzent-Ring wie eine ausgewählte Karte (nachweislich in allen Themes gut sichtbar), plus weichen Schein; das Aufblitzen ist kürzer, weil der bleibende Ring die eigentliche Markierung ist. Bewusst weiterhin **ohne** z-index - eine nach vorn geholte Karte verdeckte sonst den Klickstreifen der Nachbarkarte im Fächer
- **Glücksgriff- und Pik-Dame-Einblendung sah kaputt aus:** Das Overlay hatte weder Hintergrund noch Rahmenbreite, Innenabstand oder Maximalbreite - der Glanz-Schatten malte deshalb ein hartkantiges, milchiges Rechteck um den Text, aus dem die Überschrift seitlich herauslief. Es ist jetzt ein richtiges Panel (abgerundet, mit Unschärfe hinterlegt, umbrechender Text), und die Schriftfarben kommen aus der Theme-Palette statt aus fest verdrahtetem Weiß bzw. Hellgrün - beides war für dunkle Tische gedacht und auf dem hellen Küchentisch-Theme kaum lesbar
- Beide Fehlerbilder sind per CSS-Vertragstest festgenagelt (Ruhezustand nutzt die volle Akzentfarbe, kein z-index; Overlay definiert Hintergrund/Polster/Maximalbreite/Radius und bezieht seine Farben aus Theme-Variablen) - die Tests wurden gegen den alten Stand gegengeprüft und hätten ihn abgelehnt

## [1.84.3] - 2026-07-25

### Added
- **Terraform: fail2ban und SSH-Härtung** - der Server sperrt jetzt Adressen nach 5 Fehlversuchen für eine Stunde (fail2ban liest das systemd-Journal, weil das Ubuntu-Cloud-Image ohne rsyslog kommen kann und ein dateibasiertes Jail sonst still ins Leere liefe). Zusätzlich: Passwort- und Tastatur-Anmeldung abgeschaltet, root nur per Schlüssel, `MaxAuthTries 3`

### Changed
- **Terraform: Standard-Servertyp auf `cx23`** (aktuelle CX-Generation, 2 vCPU / 4 GB / 40 GB). Der bisherige Standard `cx22` läuft weiter, gehört aber zur Vorgänger-Generation; die Variablen-Beschreibung verweist jetzt auf `hcloud server-type list` zur Prüfung des aktuellen Angebots
- **Terraform-README auf Englisch** (Wunsch), inklusive neuem Abschnitt zur Sicherheitslage (Cloud-Firewall vor dem Host, Schlüssel-only-SSH, fail2ban, automatische Sicherheits-Updates)

## [1.84.2] - 2026-07-17

### Added
- **Terraform-Ordner für Hetzner Cloud** (`terraform/`): Ein `apply` erzeugt einen Ubuntu-24.04-LTS-Server mit Docker (offizielles Docker-Repo) und Dockge als Compose-Verwaltung, samt Cloud-Firewall (nur SSH/80/443 offen - die Dockge-UI ist bewusst nur per SSH-Tunnel erreichbar), automatischen Sicherheits-Updates und Lösch-Schutz für den Server. Standardwerte: x86-Maschine (die GHCR-Images sind amd64) in Falkenstein (Deutschland, passend zur Datenschutz-Angabe); alles per Variable änderbar. Anleitung inkl. Stack-Einspielen über Dockge im `terraform/README.md`

## [1.84.1] - 2026-07-17

### Fixed
- **Double-Opt-in: abgelaufene unbestätigte Konten geben Name und E-Mail wieder frei.** Die Registrierung mit Bestätigungs-Mail war bereits vollständig umgesetzt (Konto erst nach Klick auf den Mail-Link nutzbar, Login vorher gesperrt, Link 48 h gültig) - aber nie bestätigte Konten blieben für immer liegen und blockierten Benutzernamen und E-Mail-Adresse; der Hinweis „bitte neu registrieren" beim abgelaufenen Link lief damit ins Leere. Jetzt räumt jede Registrierung abgelaufene Unbestätigte auf (SQLite und Postgres); ein Rundlauf-Test sichert den kompletten Opt-in-Fluss ab

### Added
- **Wöchentlicher Dependency-Update-Workflow** (`deps-update.yml`): Prüft jeden Montag auf veraltete Pakete. Falls vorhanden: Update auf die neuesten Versionen, Minor-Versions-Bump samt Changelog-Zeile, Pull Request mit angefordertem Review - und **Auto-Merge, sobald alle Checks grün sind** (Chore-Updates brauchen keinen menschlichen Blick). Nur wenn die CI rot ist, bleibt der PR zur manuellen Prüfung offen

## [1.84.0] - 2026-07-17

### Added
- **Kartenrücken-Galerie:** Der 🎴-Chip öffnet jetzt eine Galerie mit allen Rücken als Vorschau-Kacheln - die aktive Wahl ist markiert, gesperrte Designs zeigen 🔒 samt Freischalt-Ziel („ab 10 Siegen"). „Was mir noch fehlt" ist damit sichtbar statt versteckt im Blindzyklus

### Changed
- **Getrennt-Status wohnt jetzt am Spieler-Chip:** Verliert jemand die Verbindung, wird sein Chip gedimmt und trägt ein pulsierendes „⏳ getrennt"-Badge, bis er zurück ist - der flüchtige Riesen-Toast mitten im Spielfeld entfällt dafür (im Protokoll steht die Meldung weiterhin)
- **Joker-Beschriftung, bestätigt für alle Ränge:** Die Geister-Beschriftung aus 1.83.0 liest die vertretene Karte generisch - jede Kombination von 2 bis Ass in allen Farben. Der Rauchtest beweist es jetzt ausdrücklich mit den Rändern des Spektrums (2, Bube, Ass)

## [1.83.1] - 2026-07-17

### Changed
- **Handkarten-Fächer beruhigt bei voller Hand** (Foto-Report, 15 Karten auf schmalem Gerät): Ab 12 Karten flacht der Fächer deutlich ab (Rotation ±4° statt ±10°, Hub 3 statt 6 px) - die Eck-Indizes werden ruhig lesbar, die Karten „tanzen" nicht mehr. Der Seitenrand-Abzug schrumpft mit (der flache Fächer hat kaum Rotations-Überhang), dadurch bekommt jede Karte einen breiteren sichtbaren Streifen und die erste Karte klebt nicht mehr angeschnitten am Rand; Mindeststreifen von 14 auf 16 px angehoben. Die Starthand bleibt bewusst ohne seitliches Scrollen
- **Hinweis-Blase kompakter:** Lange Meldungen (z. B. der Getrennt-Hinweis) bliesen den zentralen Pillen-Toast bildschirmfüllend auf - jetzt engere Breite, abgerundetes Rechteck und ruhiger Mehrzeilen-Umbruch

## [1.83.0] - 2026-07-17

### Added
- **Joker in Auslagen zeigen, welche Karte sie vertreten** (Spieler-Report: Bei „Joker, Bube, Joker" war nicht mehr erkennbar, ob das drei Buben sind oder eine 10-B-D-Folge): Auf jedem ausgelegten Joker steht jetzt klein, kursiv und gedämpft die vertretene Karte (z. B. „B♦") - sofort lesbar ohne Antippen, in der Farbsymbol-Farbe. Das hilft nebenbei beim Joker-Tausch, weil man auf einen Blick sieht, welche echte Karte gebraucht wird. Handkarten-Joker bleiben unbeschriftet (sie vertreten ja noch nichts); per DOM-Test zugesichert

## [1.82.2] - 2026-07-17

### Fixed
- **„Runde undefined" in den Schlüsselmomenten** (Foto-Report): Die Momente-Sammlung las das falsche Feld aus der Rundenhistorie (`round` statt `roundNumber`) - mein Test hatte die Struktur frei nachgebaut statt die echte zu verwenden und übersah es dadurch. Behoben; der Test nutzt jetzt die echte Struktur und sichert zusätzlich zu, dass jeder Moment eine echte Rundennummer trägt
- **Küchentisch-Theme: unlesbare helle Hinweistexte** (Untertitel, „Spiel-Code…", Abschnitts-Hinweise): Das neue Theme definierte 11 der 26 Theme-Variablen nicht (u. a. `--text-muted`, Kartenränder, Farbtöne) - die fehlenden erbten die **hellen** Werte der dunklen Themes: weiß auf hellem Holz. Der Variablensatz ist jetzt vollständig (warme, dunkle Töne), und ein neuer **Theme-Vertragstest** erzwingt maschinell, dass jedes Theme denselben Variablensatz definiert wie die Referenz - unvollständige Themes können nie wieder durchrutschen

## [1.82.1] - 2026-07-17

### Fixed
- **Punkte-Popup zeigte Auslagen mit Joker zu niedrig an** (Foto-Report: Q♦-Joker-A♦ als „+30"): Die Popup-Summe übersprang Joker-Plätze. Das Popup nutzt jetzt **exakt die Wertung der Rundenabrechnung** (Joker zählt 20, wie das Ass) - die korrekte Anzeige für dieses Beispiel ist **+50** (Q 10 + Joker 20 + A 20). Per Test festgeheftet: Popup-Wert == amtliche Rundenwertung

### Hinweis
- Falls eure Familienregel den Auslage-Joker als **vertretene Karte** wertet (im Beispiel als König = 10 → gesamt 40), wäre das eine echte Regeländerung an der Rundenwertung - bitte kurz bestätigen, dann setze ich sie sauber um (inkl. Regeltext, Messung und neuer Trainingsdaten-Version)

## [1.82.0] - 2026-07-16

### Added
- **Punkte-Popups (Brotato-Prinzip: Punkte fühlbar machen):** Beim Auslegen steigt der Wert der Auslage als „+50" auf, beim Anlegen der Kartenwert - und die gelegte Pik Dame bekommt ein großes goldenes „+100" mit Leuchten. Eigene Punkte erscheinen über der eigenen Auslagen-Zone, fremde am jeweiligen Spieler-Chip. Rein kosmetisch, respektiert reduzierte Bewegung
- **Runden-Stempel:** Jeder Rundenbeginn wird mit einem kurzen Vollbild-Stempel („RUNDE 3") gefeiert - nicht beim Neuladen oder Wiederverbinden
- **Bot-Gesichter:** Die Bots sind endlich unterscheidbar - deterministisch aus dem Namen bekommt jeder Bot ein festes Gesicht (👵 🧔 👩‍🦳 …) statt fünfmal 🤖, im Spieler-Chip wie in allen Listen. Erika sieht jetzt immer aus wie Erika
- **🎩 Spott-Titel:** Wer die Partie mit den meisten gefangenen Pik Damen beendet, wird im Ergebnis liebevoll ausgezeichnet („Damen-Magnet der Partie") - rein kosmetisch, natürlich

## [1.81.0] - 2026-07-16

### Added
- **Schlüsselmomente:** Das Partie-Ergebnis erzählt jetzt die bis zu drei dramatischsten Momente der Partie („♠ Runde 2: Flo wurde mit der Pik Dame auf der Hand erwischt - ein 100-Punkte-Schlag"). Rangfolge nach Dramatik: gefangene Dame > „Hand aus" > ausgelegte Dame > beste Einzelrunde
- **Wochenwertung der Tages-Challenge** (Mo-So): Es zählt die Summe deiner **besten 5 Tagesergebnisse** - ein, zwei verpasste Tage ruinieren die Woche nicht, und Stetigkeit schlägt den einen Glückstag. Top 5 + eigener Rang direkt im Challenge-Panel
- **Freischaltbare Kartenrücken** (kosmetisch, an Erfolge gekoppelt): Gold ab 10 Siegen, Nachtblau ab 25 Partien, Joker ab 3× „Hand aus". Auswahl über den neuen 🎴-Chip in den Lobby-Werkzeugen; gesperrte Designs verraten per Antippen ihr Ziel
- **Saisonale Akzente:** Im Dezember rieselt dezenter Schnee über den Tisch (respektiert reduzierte Bewegung), im Oktober gibt es ein 🎃-Emote, um Silvester ein 🎆 - die Bots antworten passend
- **Neues Theme „Omas Küchentisch":** helles, warmes Holz statt dunklem Filz - als fünfte Stimmung im bestehenden Theme-Wähler

## [1.80.1] - 2026-07-16

### Fixed
- **Statistik-Seite: Der Leerzustand erklärt jetzt das Zähl-Kriterium.** Untersuchung der Meldung „Statistik immer leer": Der Speicher-Pfad ist nachweislich intakt (End-to-End-Simulation: komplette Partie → Profil erscheint) - gezählt werden aber **nur regulär bis 1000 Punkte beendete Partien**; aufgegebene oder vorzeitig verlassene Spiele fließen bewusst nicht ein, einzelne Runden sind keine Partie. Der bisherige Hinweis („spielt erstmal eine Runde") war irreführend und behauptete das falsche Kriterium - jetzt steht dort präzise, was zählt und was nicht

### Changed
- **Impressum: E-Mail nur noch per Klick sichtbar** („E-Mail-Adresse anzeigen"). Die Adresse stand zwar nie im statischen HTML (JS-Zusammenbau), aber Headless-Scraper sehen das fertige DOM - jetzt entsteht sie erst nach einem Klick. Ein Klick ist für die Impressums-Erreichbarkeit zumutbar und gängige Praxis

## [1.80.0] - 2026-07-16

### Added
- **Soziale Bots:** Auf ein menschliches Emote antwortet jetzt gelegentlich **genau ein** Bot mit einem passenden Gegen-Emote (mit Varianz - auf 😤 gibt es auch mal Schadenfreude 😂, auf 😱 mal Mitgefühl, mal Gelächter). Bewusst sparsam gehalten: 45 % Chance, tischweiter 8-Sekunden-Cooldown, Antwort nach 0,7-2,2 s („gesehen, kurz überlegt"). Kontext-Reaktion nach Catan-Vorbild: Wer ⏳ schickt, während ein **Bot** am Zug ist, bekommt genau von diesem ein 😤/⏳ zurück. Bots antworten nie auf Bots (keine Kaskaden)
- **Glücksgriff-Reaktion:** Ergattert ein Mensch beim Abheben Pik Dame oder Joker, staunt der Tisch (😱) - Bots feiern ihre eigenen Griffe nicht

### Fixed
- **Pik-Dame-Reaktion kommt jetzt im Moment des Geschehens:** Highlight-Emotes (gelegte ♠Q, Glücksgriff) nutzen ein kurzes Reaktionsfenster (0,15-0,7 s) statt bis zu 1,8 s - vorher wirkte die Reaktion „wie nach dem Zug" (Spieler-Feedback)

## [1.79.2] - 2026-07-16

### Fixed
- **Auslagen-Liste: sichtbare Scroll-Kante.** Die letzte Auslagen-Reihe schnitt hart an der Unterkante ab und der Stapel-Glow strahlte darüber - das sah wie ein Überlappungs-Bug aus (per Debug-Overlay-Screenshot entdeckt), war aber ein Scrollbereich ohne jeden Hinweis. Jetzt: Luft unter der letzten Reihe und eine weiche Ausblend-Kante, solange unten weitere Auslagen liegen (dasselbe Muster wie die seitlichen Hand-Scrollkanten)

### Changed
- Debug-Panel per Antippen zwischen oben und unten umdockbar, damit es bei Diagnosen nicht den Kopfbereich verdeckt

## [1.79.1] - 2026-07-16

### Fixed
- **Hauptmenü tot („Neues Spiel", „Beitreten", „Tutorial" ohne Funktion) - kritischer Hotfix:** Beim PWA-Start kann iOS kurzzeitig altes, gecachtes HTML mit dem neuen Script kombinieren. Das frische Debug-Overlay (1.79.0) griff dann auf noch nicht vorhandene Elemente zu, der ungefangene Fehler brach den Start **vor** dem Verbindungsaufbau ab - und verhinderte ausgerechnet die eingebaute Selbstheilung (Versions-Stempel → automatischer Reload). Der Debug-Start ist jetzt vollständig abgesichert (ein optionales Feature darf den kritischen Startpfad nie brechen), und der Client-Rauchtest fährt zusätzlich einen „Cache-Versatz"-Lauf: neues Script auf altem Markup muss booten und die Verbindung erreichen - dieser Test schlägt mit dem 1.79.0-Stand exakt mit dem Live-Fehler fehl

## [1.79.0] - 2026-07-16

### Added
- **🐞 Debug-Overlay (optional, für Fehlersuche):** In den Lobby-Werkzeugen („🐞 Debug: Aus/An") und im Spiel-Zahnrad zuschaltbar. Zeigt ein 10/50-px-Messgitter, farbige Umrandungen der Schlüssel-Container (App = rot, Screen = orange, Handleiste = cyan, Hand = gelb) und ein Live-Metrik-Panel: alle Viewport-Höhenquellen (innerHeight, visualViewport, 100dvh, gemessene --appvh, tatsächliche App-Höhe **und deren Differenz** - das Lücken-Maß der letzten PWA-Bugs), Safe-Areas, Standalone-Status, Anzeigegröße und Version. Ein Screenshot mit aktivem Overlay macht Layout-Fehlerbilder aus der Ferne exakt vermessbar. Einstellung bleibt gespeichert

### Fixed
- **„Spiel starten" steht jetzt über dem Hauptmenü-Knopf** in der Spiel-Lobby - die Primäraktion zuerst, der Rückweg darunter. Die umgekehrte Reihenfolge (seit 1.77.1) war verwirrend; alle übrigen Menüs folgen bereits diesem Muster (geprüft: Rundenende, Challenge-Intro, Bestätigungsdialoge)

## [1.78.3] - 2026-07-16

### Fixed
- **PWA: Lücke unter der Handleiste bzw. (nach Doppeltipp) oben** - beides dieselbe Ursache: Beim PWA-Kaltstart lieferte die gemessene Fensterhöhe zeitweise einen zu kleinen Wert, der App-Container blieb kürzer als der Bildschirm und ließ sich im entstandenen Spielraum verschieben. Das ist der Spiegelfall des v1.72-Bugs (damals meldete `100dvh` zu wenig, die Messung rettete; jetzt umgekehrt). Die Container-Höhe nimmt jetzt per `max()` **die größere beider Quellen** - damit ist der Viewport in beiden Fehlerbildern gefüllt. Zusätzlich: Messung über `visualViewport` (im Standalone verlässlicher) mit Kaltstart-Nachmessung, und die Gesamtseite ist als nicht verschiebbar markiert (`overscroll-behavior: none`)

## [1.78.2] - 2026-07-16

### Fixed
- **PWA: Doppeltipp auf leere Flächen verschiebt das Bild nicht mehr** - iOS löste dort trotz deaktiviertem Zoom einen Smart-Zoom-Versatz aus. `touch-action: manipulation` unterbindet das (und entfernt nebenbei die 300-ms-Tipp-Verzögerung); Wischen und Scrollen bleiben unberührt
- **Ausgewählte Karten ragten auch bei normaler UI-Größe über die Werkzeugleiste:** Die Auswahl hob Karten doppelt an - einmal per CSS (−14 px, der dokumentierte Mechanismus) und zusätzlich per redundanter Transform-Zeile im Client (−18 px) = 32 px bei nur 6 px Reserve. Die Redundanz ist entfernt, die verbleibende Anhebung hat jetzt ein eigenes Platzbudget im Hand-Container (alle Größenstufen + Querformat angepasst), die Werkzeugleiste liegt zusätzlich immer über den Karten. Der CSS-Vertragstest aus 1.78.1 prüft nun Kartenhöhe **plus Anhebung** gegen jede Container-Höhe

### Added
- **Challenge: „7 Tage sichtbar" gilt jetzt wörtlich.** Die Daten waren nie weg (persistentes Volume, 7-Tage-Aufbewahrung funktionierte) - aber die Anzeige kannte nur den aktuellen Tag, gestern verschwand still aus dem Blick. Die Challenge-Auswertung zeigt jetzt aufklappbar die **vergangenen Tage**: Tagessieger, Teilnehmerzahl und dein eigenes Ergebnis samt Platz pro Tag (leere Vortage werden übersprungen). Kein Watchtower-Problem

## [1.78.1] - 2026-07-15

### Fixed
- **Handkarten sprengten bei UI-Größe „groß"/„sehr groß" den Rahmen** (Foto-Report, PWA und Browser): Die Größenstufen vergrößerten die Karten (bis 112 px), der Hand-Container behielt aber seine Basis-Höhe für 90-px-Karten - die Karten ragten über die Werkzeugleiste, mit ausgewählten Karten (+32 px Anhebung) besonders deutlich. Jede Stufe bringt jetzt die passende Container-Höhe mit (im knappen Querformat entsprechend zurückgenommen). Ein neuer CSS-Vertragstest erzwingt maschinell, dass **jede** Kartengröße in ihren Container passt - er war vor dem Fix rot

### Changed
- **Challenge: „Noch mal probieren":** Nach einer Tages-Challenge heißt der Knopf am Spielende nicht mehr „Neue Partie (Rematch)", sondern **„🔁 Noch mal probieren"** - und startet solo **direkt** dieselbe Challenge neu (gleiches Tages-Deck, deterministisch identische Runde 1, per Test zugesichert), ohne Umweg über die Lobby. Mit mehreren Menschen bleibt das Bereit-Gate erhalten

## [1.78.0] - 2026-07-15

### Changed
- **Abheberegel korrigiert (Missverständnis meinerseits ausgeräumt):** Der abgehobene Packen wird **nicht** für die Runde beiseitegelegt - er kommt nach dem Verteilen **zurück in den Nachziehstapel**. Abheben bestimmt nur, **wo** das Verteilen beginnt; keine Karte verlässt je das Spiel. Der Start-Nachziehstapel ist damit wieder **konstant** (bei 4 Spielern immer 49 Karten: 110 − 60 Handkarten − 1 Ablage) - die in v1.77.2 gemeldeten „schwankenden Stapel" waren die Folge meiner Fehlinterpretation aus v1.71, nicht der Familienregel. Glücksgriff unverändert; die Abhebekarte wird dem Abheber gezeigt und ist schlicht die erste verteilte Karte. Die „Beiseite"-Anzeige aus v1.77.2 ist wieder entfernt (es gibt nichts mehr anzuzeigen)
- **Messbare Folge** (200 Bot-Spiele, 0 Hänger): Die Patt-Quote fällt von ~57 % auf **~4 %** - Runden enden wieder fast immer durch Rausgehen (mittlere Länge 32 Züge). Die Rundenende-Regel selbst bleibt unverändert: Stapel leer + Ablagekarte nicht aufnehmbar → Runde endet, Ablage wird nie neu gemischt
- ⚠️ Durch die geänderte Schnitt-Logik ändern sich die **Tages-Challenge-Decks einmalig** mit diesem Update
- **Trainingsdaten:** Regelversion im Zug-Log auf 3 erhöht; der Trainings-Loader nutzt per Default nur noch rv-3-Daten (die rv-2-Züge entstammen den zwischenzeitlichen Beiseite-Regeln - ein anderes Spiel)

## [1.77.2] - 2026-07-15

### Fixed
- **Der beim Abheben beiseitegelegte Packen ist jetzt am Tisch sichtbar** (Spieler-Report: „In 2 Runden sind 20 Karten vom Ziehstapel weg?!"): Neben der Ablage zeigt ein passiver, gestrichelter Mini-Stapel „Beiseite" mit Anzahl, wie viele Karten der Abheber für diese Runde aus dem Spiel genommen hat. Die Bilanz stimmte immer (per 300-Runden-Simulation erneut verifiziert: Start-Nachziehstapel schwankt regelbedingt zwischen 9 und 38 Karten bei 4 Spielern, alle 110 Karten stets erfasst) - jetzt kann man sie auch **sehen**: Hände + Ablage + Nachziehen + Beiseite = 110
- Flackernden Zug-Timer-Test deterministisch gemacht (bei zufälligem Mensch-Abheber blieb die Testrunde in der Abhebephase hängen - seltener roter CI ohne Codefehler)

## [1.77.1] - 2026-07-14

### Fixed
- **Aus einer erstellten Lobby führt jetzt ein Weg zurück:** Neuer Knopf „🏠 Zurück zum Hauptmenü" in der Spiel-Lobby (vor Spielstart). Vorher saß man nach „Neues Spiel erstellen" fest - selbst ein Neuladen sprang per Auto-Fortsetzen sofort wieder in die Session. Der Server gibt den Sitz frei (Bereit-Status und Punkte werden bereinigt, Bots rücken nach, die Organisator-Rolle geht automatisch an den nächsten Menschen über), der Client vergisst die Zugangsdaten dieser Session und lädt das Hauptmenü. Im laufenden Spiel bleibt der Weg über 🏳️ Aufgeben; E2E-getestet über den echten Server (Beitreten → Verlassen → Sitz frei)

## [1.77.0] - 2026-07-14

### Changed
- **Rundenergebnis in zwei Reitern:** Reiter „Ergebnis" (standardmäßig aktiv) zeigt die tabellarischen Rundenwerte, Gewinner und neue Erfolge; Reiter „📈 Statistik" enthält die Detail-Tabelle, den Punkteverlauf-Graphen und (am Spielende) die Partie-Totals. Vorher stand alles untereinander - bei 4 Spielern rutschte der Weiter-Knopf unter den Falz und man musste scrollen, um die nächste Runde zu bestätigen. Der Statistik-Reiter erscheint nur, wenn er Inhalt hat
- Der Client-Rauchtest rendert das Ergebnis-Overlay jetzt mit einem echten 4-Spieler-Rundenende und prüft die Reiter-Mechanik (Standard-Reiter, Wechsel per Klick) im DOM; dabei wurde der WebAudio-Stub des Tests korrigiert (verkettbares `connect`), der das Overlay-Rendering im Test stillschweigend abbrach

## [1.76.1] - 2026-07-14

### Fixed
- **Pause-Knopf funktioniert wieder.** Der Server pausierte auf Knopfdruck sogar korrekt - aber `paused` und der Abstimmungsstand fehlten in der publicState-Positivliste. Der Client sah daher weder Overlay noch Knopf-Zustand, während alle Züge serverseitig mit „Das Spiel ist pausiert" abgelehnt wurden: Der Knopf wirkte komplett kaputt und das Spiel danach eingefroren. Jetzt sind Pause-Status und Stimmen (`1/2 dafür`) sichtbar, Overlay und Fortsetzen-Knopf greifen; abgesichert per Solo- und Zwei-Spieler-Regressionstest

## [1.76.0] - 2026-07-14

### Changed
  - **ONNX:** Modelle wurde erneut trainiert, um die aktuelle Regelversion zu berücksichtigen.
  - **Docs** ReadTheDocs-Dateien aktualisiert.
  - **CI/CD** Chore: Updated checkout to v5
  - **Docker** Updated compose files to use dockerproxy instead of directly exposing the socket.

## [1.75.0] - 2026-07-14

### Changed
- **Trainingsdaten-Qualität (menschliche Züge für die Bot-Ausbildung):**
  - **Abgebrochene Spiele zählen nicht mehr:** Jede Log-Zeile trägt jetzt ein `outcome` (`completed`/`forfeit`); aufgegebene Partien werden markiert und vom Trainings-Loader standardmäßig übersprungen - halbe Partien lehren halbe Strategien
  - **Regelversion im Log (`rv`):** Alle Daten von vor den Regeländerungen dieser Woche (Packen beiseite, kein Nachschub, Rundenende-Regel) stammen aus einem anderen Spiel - der Loader schließt sie standardmäßig aus (Zeilen ohne Feld gelten als Version 1). Für andere Analysen per Parameter wieder einbeziehbar
  - **Zurückgenommene Stapel-Aufnahmen (↩︎ Zurücklegen) werden nicht mehr geloggt** - ein sofort rückgängig gemachter Zug ist nie passiert und hätte dem Modell Aufnahmen ohne Folgeaktion beigebracht
  - Log-Format-Doku (rl-setup) entsprechend erweitert; Filter per synthetischem Datensatz verifiziert (4 Zeilen → exakt die 1 gültige bleibt)

## [1.74.1] - 2026-07-14

### Changed
- **Zwei Bot-Taktik-Hypothesen gemessen statt geraten** (je 5000 gepaarte Selbstspiele, 4× Zen, unter den neuen Regeln): (1) Kombinationen auf 3 Karten kürzen und den Rest fürs Anlegen behalten → **50,24 % Sieganteil, kein Effekt**. (2) Resthand auf „≡ 1 mod 3" steuern (eine Karte für den Pflicht-Abwurf, Rest in Dreiern - die präzisierte Fassung von „durch 3 teilbar") → **49,24 %, kein Effekt**. Erklärung: Eine zurückgehaltene Karte kann jederzeit an die eigene Auslage angelegt werden - der Bot legt sie meist im selben Zug wieder hin; „Flexibilität durch Zurückhalten" existiert im Regelwerk bereits gratis über das Anlegen. Beide Stellschrauben bleiben als dokumentierte, standardmäßig inaktive Mess-Knöpfe im Code (`capMeldSize`, `mod3Trim`); das Bot-Verhalten ist **unverändert**

## [1.74.0] - 2026-07-14

### Changed
- **Bei leerem Nachziehstapel wird jetzt GAR NICHTS nachgelegt** - auch nicht der beim Abheben beiseitegelegte Packen (v1.73 hatte ihn noch als Nachschub verwendet; das war meine Annahme, nicht die Familienregel). Es gilt schlicht: Kannst du die oberste Ablagekarte aufnehmen, ist das dein Zug - kannst du es nicht, **endet die Runde sofort** und wird gewertet (Auslagen plus, Handkarten minus, kein Gewinner-Bonus). Regeln DE/EN und Doku entsprechend geschärft
- ℹ️ **Messbare Folge** (200 Bot-Spiele simuliert, 0 Hänger): ~57 % der Runden enden jetzt über diese Regel statt durch Rausgehen, mittlere Rundenlänge 24 Züge - die arithmetische Konsequenz aus beiseitegelegtem Packen plus null Nachschub. Falls sich das live zu kurz anfühlt, ist die Stellschraube der erlaubte Abhebe-Bereich (kleinerer Packen = längere Runden)

### Fixed
- **Regel-Audit (angefordert):** Alle Aussagen des Regeltexts wurden systematisch gegen die Engine geprüft - Satz 3-8 Karten mit maximal doppelter Farbe, Folgen bis 13 ohne Wert-Dopplung und mit K-A-2-Ring, verdecktes Ausmachen (letzte Karte nicht aufnehmbar), Anlegen nur an eigene Auslagen, Joker-Tausch nur gegen die exakt repräsentierte Karte und der getauschte Joker dauerhaft aus dem Spiel, Punktwerte 5/10/20/100, Hand-aus-Verdopplung, Abheben/Glücksgriff/Beiseitelegen. **Einzige gefundene Abweichung war das Nachlegen** - mit diesem Release behoben; alles andere entspricht den Regeln

## [1.73.0] - 2026-07-14

### Fixed
- **Ein Spieler konnte unrettbar feststecken** (Spieler-Report mit Screenshot): Nachziehstapel leer, oberste Ablagekarte nicht regelkonform aufnehmbar - ziehen war clientseitig gesperrt, aufnehmen verboten, die Runde lief endlos weiter. Zwei Ursachen: Der Client deaktivierte den Zieh-Klick bei 0 Karten (der Server hätte reagiert, der Klick kam nie an), und die Rundenende-Prüfung wertete einen vollen Ablagestapel als „noch nachmischbar" - wodurch die seit jeher versprochene Ende-Regel praktisch nie zündete

### Changed
- **Familienregel-Rundenende (wie ursprünglich gefordert):** Der Ablagestapel wird **nicht mehr neu gemischt**. Ist der Nachziehstapel leer, wird zuerst der beim Abheben beiseitegelegte Packen nachgelegt; ist auch der aufgebraucht, gilt: Kann der Spieler am Zug die oberste Ablagekarte aufnehmen, ist das sein Zug - **kann er es nicht, endet die Runde sofort und wird ganz normal gewertet** (ausgelegte Karten plus, Handkarten minus, kein Gewinner-Bonus). Regeln DE/EN und Doku entsprechend aktualisiert
- Bots weichen im Endspiel automatisch auf die Ablage-Aufnahme aus, wenn Ziehen unmöglich ist (in der Simulation hingen sonst 2 von 150 Spielen genau dort). 200 Spiele Robustheits-Simulation: 0 Hänger, ~3 % der Runden enden über die neue Regel

## [1.72.1] - 2026-07-14

### Changed
- **Das Caddy-Image wird nur noch gebaut, wenn sich wirklich etwas geändert hat.** Der Build ist langsam (xcaddy kompiliert Go, arm64 unter Emulation), das Rezept ändert sich aber so gut wie nie. Vor jedem Build vergleicht der Job jetzt mit dem bereits veröffentlichten Image: Rezept-Hash (alle Dateien in `docker/caddy`) sowie die Digests **beider Caddy-Basis-Images**. Nur wenn sich davon etwas unterscheidet, wird neu gebaut - sonst wird das vorhandene Image für die neue Version **umgetaggt** (Sekunden statt Minuten), sodass `:vX.Y.Z` weiterhin für jedes Release existiert
- Wichtig dabei: Die Basis-Digests sind Teil der Prüfung. Ein reiner Datei-Vergleich hätte den Hauptnutzen zerstört - **Caddy-Sicherheitspatches** werden weiterhin automatisch mit dem nächsten Release eingesammelt. Sind die Upstream-Digests nicht lesbar, wird im Zweifel gebaut

## [1.72.0] - 2026-07-14

### Fixed
- **PWA: Der tote schwarze Streifen unter der Handleiste ist weg.** Per Screenshot diagnostiziert: Im iOS-Standalone-Modus weicht `100dvh` von der echten Fensterhöhe ab - der App-Container endete über der Unterkante, Hand und Punkte-Badge schwebten. Die App misst jetzt die echte Höhe (`innerHeight`) und nutzt sie **nur im installierten PWA** als Container-Höhe; Browser-Tabs bleiben unberührt. Zusammen mit dem 16-px-Polster-Fix aus 1.71.1 sitzt die Leiste jetzt an der Kante

### Added
- **Caddy-Image wird als Package veröffentlicht:** `ghcr.io/floriandeutsch89/pikdame-local-caddy` (`:latest` + `:vX`, amd64 + arm64) - der Reverse-Proxy mit einkompiliertem CrowdSec-Bouncer-Plugin (xcaddy). Jedes Release baut auf der aktuellen `caddy:2-alpine`-Basis neu - genau richtig für ein Binary am offenen Internet. Die Prod-Compose dokumentiert den Umstieg von Server-Build auf Pull (dann hält Watchtower auch den Proxy aktuell); CI lintet das Caddy-Dockerfile mit

## [1.71.1] - 2026-07-14

### Fixed
- **PWA (installierte App auf dem Homescreen): Hand, Fortschrittsbalken und Punkte-Badge sitzen jetzt tiefer.** Im Standalone-Modus reservierte die App die volle Home-Indicator-Zone plus Polster, wodurch die Handleiste sichtbar über der Unterkante schwebte. Ein Teil der Reserve wird zurückgegeben (~16 px); der Browser-Modus ist unberührt (`display-mode: standalone` greift nur in der installierten App)

## [1.71.0] - 2026-07-13

### Changed
- **Familienregel beim Abheben (in Regeln + Spiel verewigt):** Der abgehobene Packen wird jetzt **beiseitegelegt** - alle Karten vor der Abhebestelle plus die Abhebekarte selbst kommen für die Runde aus dem Spiel; verteilt und gezogen wird nur der Rest. Läuft der Nachziehstapel leer, wird **zuerst der beiseitegelegte Packen** gemischt nachgelegt (erst danach wie bisher die Ablage). Glücksgriffe bleiben wie gehabt: Pik Dame/Joker an der Abhebestelle wandern in die Hand des Abhebers; die nächste normale Karte gilt dann als Abhebekarte und geht mit dem Packen beiseite
- Der **Abhebebereich ist entsprechend begrenzt** (je nach Spielerzahl), damit nach dem Beiseitelegen immer für alle verteilt werden kann - der Slider deckt automatisch nur den erlaubten Bereich ab. ⚠️ Durch die neue Schnitt-Formel ändern sich die **Tages-Challenge-Decks einmalig** mit diesem Update (Bestenliste des laufenden Tages nicht direkt vergleichbar über den Deploy-Zeitpunkt hinweg)
- **RL/Bots:** Regeländerung betrifft alle gleichermaßen; Observation- und Action-Space sind unverändert, bestehende Modelle spielen weiter. Da die Runde jetzt mit weniger Nachziehkarten läuft, ist ein Neutraining mittelfristig sinnvoll

### Fixed
- **Tutorial: Hinweise wiederholen sich nicht mehr.** „Du bist dran! Ziehe eine Karte …" erschien jede Runde erneut, weil ein Hinweis nur beim aktiven Weiter-Klick als gesehen galt - verschwand er von selbst (weil man z. B. einfach zog), wurde er nie abgehakt. Jetzt gilt: einmal gezeigt = gesehen, egal wie er endet

### Added
- **Tutorial zeigt jetzt, WOMIT man es macht:** Die konkreten Karten glühen golden - die legbare Kombination beim Auslegen-Hinweis (Satz- und Folgen-Suche, bewusst konservativ ohne Joker/Ringfolgen), die Pflichtkarte nach einer Stapel-Aufnahme samt passender eigener Ziel-Auslage, die Pik Dame und Joker bei ihren Hinweisen. Respektiert „Bewegung reduzieren"

## [1.70.1] - 2026-07-13

### Fixed
- **Tages-Challenge ist jetzt wettbewerbs-fest.** Bisher war der Challenge-Spieler Host seiner eigenen Session und konnte sich mitten in der Partie **leichtere Bots einstellen** (Bot-Chip-Menü) oder **Hausregeln ändern** (Zug-Timer, Schwellen-Modus) - und so die Bestenliste verzerren. Jetzt sind in der Challenge Bot-Stärke (Zen-Meister für alle, weltweit) und Regeln **serverseitig eingefroren**; nur das interne Setup darf sie beim Erstellen setzen. Der Client bietet die Menüs in der Challenge gar nicht erst an. Normale Partien bleiben voll einstellbar (per Test abgesichert)

## [1.70.0] - 2026-07-13

### Added
- **Stapel-Aufnahme zurücknehmen (Vertipper-Ausweg):** Wer den Ablagestapel versehentlich antippt, kann die Aufnahme mit „↩︎ Zurücklegen" rückgängig machen - solange die aufgenommene oberste Karte noch nicht gelegt wurde (Phase 1 der Zwei-Phasen-Aufnahme). Das ist konstruktionsbedingt fair: Die Karte war ohnehin für alle sichtbar, es ist keine verdeckte Information geflossen, am Tisch hat sich nichts geändert. Die Karte wandert exakt zurück an die Stapelspitze (auch das Bot-Gedächtnis wird zurückgesetzt), danach zieht man ganz normal neu. Sobald die Pflichtkarte gelegt wurde, gibt es bewusst kein Zurück mehr

### Changed
- **Abhebe-Aufdeckung neu gestaltet** (privat vs. öffentlich, wie am echten Tisch):
  - **Glücksgriff (Pik Dame/Joker an der Abhebestelle):** Großes „🍀 GLÜCKSGRIFF!"-Popup mit Kleeblatt für den **ganzen Tisch** (grüne Variante der Pik-Dame-Ansage) plus die goldenen Karten - auch wenn ein **Bot** den Glückstreffer landet. Der Jackpot-Moment gehört allen
  - **Gewöhnliche Karte:** sieht **nur der Abheber** (kurzes, dezentes „Deine Abhebekarte - bleibt im Deck") - der Server schickt sie den anderen gar nicht erst. Genau wie beim physischen Abheben: Nur wer abhebt, sieht die Karte; für alle anderen bleibt sie verdeckt
  - Die Karte, die eine Glücks-Serie beendet, sieht ebenfalls nur der Abheber (gedimmt, „bleibt im Deck")
- **Zum gemeldeten „nur einmal abheben"-Eindruck:** Die Engine ist korrekt - das Abheben passiert **jede Runde**, der Abheber rotiert mit dem Geber (per Regressionstest über 6 Runden festgeschrieben). Bei 1 Mensch + 3 Bots bist du aber nur jede 4. Runde der Spieler rechts vom Geber; die Bot-Runden hoben bisher **unsichtbar** automatisch ab. Mit dem neuen Glücksgriff-Popup ist der Schritt jetzt immer dann sichtbar, wenn etwas passiert

## [1.69.0] - 2026-07-13

### Changed
- **Große Hände (ab 16 Karten, z. B. nach einer Stapelaufnahme) sind auf dem Handy jetzt seitlich scrollbar** statt immer enger gestaucht zu werden. Bisher blieben hochkant nur ~14 px sichtbarer Streifen pro Karte (Apple empfiehlt 44 px Touchziele) - bei 25+ Karten lief die Hand sogar über den Rand. Jetzt behält jede Karte einen komfortablen Streifen (26 px+), man wischt seitlich:
  - dezente Fade-Kanten zeigen nur dort, wo tatsächlich weitere Karten liegen
  - frisch aufgenommene Karten werden automatisch ins Bild gescrollt - so ist sofort klar, dass die Hand jetzt scrollt
  - die Scroll-Position übersteht Zwischen-Updates; kein versehentliches Seiten-Zurück beim Wischen (`overscroll-behavior`)
  - Normalfall (≤15 Karten), Querformat und Desktop sind unverändert - dort passt alles ohne Scrollen

## [1.68.0] - 2026-07-13

### Added
- **Die abgehobenen Karten werden jetzt kurz aufgedeckt** - mit einfliegender Animation für alle am Tisch: die beim Glücksgriff behaltenen Karten (golden leuchtend, auch mehrere in Serie, wenn Joker/Pik Dame aufeinander folgen) plus die gewöhnliche Karte, die die Serie beendet hat (leicht gedimmt - sie bleibt im Deck). Läuft auch beim automatischen Abheben (Bots, Challenge), damit der Schritt in jeder Runde sichtbar ist. Rein visuell: der StateEncoder liest das Feld nicht, Bots und RL-Training bleiben davon unberührt; respektiert „Bewegung reduzieren" und läuft nicht im Hintergrund

### Changed
- **Doku aufgeräumt:** Die Seiten „WebSocket protocol", „Game constants" und „Configuration" zeigten ihre Überschrift doppelt (die eingebundene generierte Datei brachte eine zweite H1 mit) - behoben. `docs/OPERATIONS.md` und `docs/RL_TRAINING.md` sind vollständig in die Read-the-Docs-Struktur migriert (`admin/operations` bzw. neue Seite `developer/rl-setup`) und als Einzeldateien entfernt; alle Verweise im Code, README, k8s- und Docker-Doku zeigen jetzt auf die gerenderten Seiten. Der Rundenstart (Abheben inkl. Glücksgriff-Serie) ist in der Overview dokumentiert

## [1.67.0] - 2026-07-13

### Added
- **Abheben ist jetzt ein echter, interaktiver Schritt zum Rundenstart** - wie in den Regeln beschrieben. Ist der Abheber (Spieler rechts vom Geber) ein verbundener Mensch, startet die Runde in der neuen Phase „Abheben": Er wählt auf einer Deck-Leiste selbst die Stelle (Touch, Maus oder Tastatur), alle anderen sehen „X hebt ab …". Liegen an der Stelle Pik Dame oder Joker, gehören sie wie bisher sofort ihm (Glücksgriff)
- **Der Tisch kann nie blockieren:** 45-Sekunden-Frist mit sichtbarem Countdown, danach wird automatisch abgehoben - ebenso sofort, wenn der Abheber die Verbindung verliert oder der Server mitten im Abheben neu startet
- **Bots heben weiterhin sofort automatisch ab.** Dadurch bleiben Selbstspiel-Simulationen, der Lasttest und das **RL-Training** (alle Sitze sind Bots) exakt so synchron wie bisher - Observation-Space, Action-Space und Reward sind unverändert. Das Abheben wird bewusst keine lernbare Aktion: Die Karten liegen verdeckt, die Schnittposition trägt null Information
- **Tages-Challenge bleibt automatisch und geseedet:** Ein frei gewählter Schnittpunkt würde die weltweit identischen Decks auseinanderlaufen lassen
- **Sicherheit:** Das gemischte Deck liegt während der Abhebe-Phase nur serverseitig; `publicState` ist eine Positivliste und gibt es nie heraus (per Test abgesichert). Regeln (DE+EN) und Protokoll-Doku aktualisiert; 10 neue Tests inkl. Ende-zu-Ende über den echten Server

## [1.66.0] - 2026-07-13

### Changed
- **Desktop-Darstellung: Das Spiel nutzt große Bildschirme jetzt wirklich.** Bisher bekam ein 24-Zoll-Monitor dieselben 62-px-Karten wie ein 6-Zoll-Handy, gedeckelt auf 880 px Breite - alles wirkte winzig. Neu: zwei Desktop-Stufen (ab 1100 px und ab 1500 px Fensterbreite), die Schriftgröße, Karten (Hand bis 86 px statt 62 px), Stapel, Auslagen und Spielfläche (bis 1200 px) gemeinsam hochskalieren. iPhone/Tablet bleiben unverändert
- Die manuelle **Anzeigegröße „Groß/Sehr groß"** (für ältere Mitspieler) hat eigene Desktop-Werte bekommen: Sie war für Handys abgestimmt und hätte auf einem Monitor die Karten sonst *kleiner* gemacht als der neue Desktop-Standard. Jetzt gilt auf jedem Gerät durchgängig: Normal < Groß < Sehr groß

## [1.65.1] - 2026-07-13

### Fixed
- **Lizenz ergänzt und Widerspruch behoben.** Das Repo hatte **keine `LICENSE`-Datei** - juristisch heißt das im Zweifel „alle Rechte vorbehalten", also **niemand** hätte den Code nutzen, forken oder betreiben dürfen. Gleichzeitig behauptete `package.json` bereits **MIT**, während die Docker-Images sich als `UNLICENSED` labelten. Jetzt einheitlich **MIT** (© 2026 Florian Deutsch):
  - `LICENSE` im Repo-Wurzelverzeichnis
  - Image-Label `org.opencontainers.image.licenses` in beiden Dockerfiles auf `MIT` korrigiert
  - `LICENSE` wird **in die Images kopiert** - MIT verlangt, dass Lizenz- und Copyright-Hinweis jede Kopie begleiten, und ein Container-Image ist eine Kopie
  - Lizenz-Abschnitt im README

## [1.65.0] - 2026-07-13

### Added
- **Helm: ONNX-Bots per Overrides statt eigenem Chart.** Bewusst **kein** zweiter Chart - der bestehende parametrisiert das Image bereits, ein zweiter würde nur Ingress/PVC/Service-Templates duplizieren. Stattdessen: `helm/pikdame/values-onnx.yaml` (setzt Image auf das ONNX-Package und `onnx.enabled=true` → `PIKDAME_ONNX=1`):
  ```
  helm install pikdame oci://ghcr.io/floriandeutsch89/charts/pikdame \
    --version <X.Y.Z> -f helm/pikdame/values-onnx.yaml
  ```
  Gleiche UID/GID (10001), ein vorhandenes PVC läuft weiter
- **Schutzplanke:** Der Chart **verweigert das Rendern**, wenn `onnx.enabled=true` mit dem Standard-Image (Alpine) kombiniert wird - genau diese Kombination würde still auf die heuristischen Bots zurückfallen, weil `onnxruntime-node` glibc braucht. Lieber beim Installieren scheitern als Wochen später rätseln. CI prüft, dass die Schutzplanke greift

### Changed
- **Datenschutzerklärung: Hosting-Abschnitt ergänzt** (DE + EN). Der Server wird bei der **IONOS SE** (Elgendorfer Str. 57, 56410 Montabaur) gehostet; IONOS wird als **Auftragsverarbeiter nach Art. 28 DSGVO** benannt, Rechtsgrundlage Art. 6 Abs. 1 lit. f DSGVO, Serverstandort Deutschland, keine Drittlandübermittlung, ausdrücklich **keine Web-Analyse** (weder IONOS WebAnalytics noch Google Analytics). Zudem wurde die bisher irreführende Formulierung „auf dem eigenen Server des Betreibers" korrigiert

## [1.64.0] - 2026-07-13

### Changed
- **ONNX Models** Neu trainierte Modelle (stärker)

## [1.63.0] - 2026-07-12

### Added
- **Zweites Container-Image mit fertigen ONNX-Bots.** Jeder Release veröffentlicht jetzt zusätzlich `ghcr.io/floriandeutsch89/pikdame-local-onnx` (`:latest` und `:vX.Y.Z`, amd64 + arm64) - Laufzeit und trainierte Modelle sind bereits enthalten, `PIKDAME_ONNX=1` ist gesetzt. Kein Selbstbau mehr nötig:
  ```
  docker run -d -p 8080:8080 -v pikdame-data:/app/data \
    ghcr.io/floriandeutsch89/pikdame-local-onnx:latest
  ```
  Das Standard-Image bleibt unverändert schlank (Alpine, heuristische Bots). Beide nutzen dieselbe UID/GID (10001) und damit dasselbe Daten-Volume. Der ONNX-Build läuft als **eigener Job**, damit ein Fehler dort das Haupt-Image nie blockiert

### Changed
- **Reward-Funktion des RL-Trainings vergleicht jetzt gegen den DURCHSCHNITT der Gegner statt gegen den Besten.** Der bisherige Vergleich mit dem stärksten von drei Gegnern machte die Belohnung von fremdem Losglück abhängig - also von Rauschen, das der Agent nicht beeinflussen kann. Rauschen im Ziel ist genau das, was den Critic am Lernen hindert (sichtbar an schlechter `explained_variance`). Gemessen über je 400 Spiele:

  | Formel | Runden-Reward eines Durchschnittsspielers | Streuung (SD) |
  | --- | --- | --- |
  | alt (Maximum) | **−5,17** | 3,69 |
  | **neu (Durchschnitt)** | **−0,07** | **2,96** |

  Das Signal ist jetzt **um null zentriert** (ein positiver Runden-Reward heißt tatsächlich „besser als der Tisch") und rund **20 % rauschärmer**. Die neue Baseline des heuristischen Bots liegt bei **−0,62** (medium) bzw. **−0,59** (zen) - das ist die Zahl, die ein Modell schlagen muss
  - **Achtung:** Werte von vor v1.63.0 sind **nicht vergleichbar**, und die bisher trainierten Modelle haben ein anderes Ziel optimiert - sie sollten neu trainiert werden. Die alte Formel lässt sich mit `PIKDAME_RL_REWARD=max` reproduzieren
- `eval_onnx.py` und die Trainings-Doku nennen die neuen Baselines

## [1.62.0] - 2026-07-12

### Added
- **ONNX-Modelle lassen sich jetzt tatsächlich ausliefern** - über ein neues, separates Image `docker/Dockerfile.onnx`. Bisher fehlte sowohl das Kopieren des `models/`-Ordners als auch die Laufzeit `onnxruntime-node`, `PIKDAME_ONNX=1` fiel also **still** auf die Heuristik zurück.
  - **Wichtig:** Das Standard-Image ist **Alpine (musl)** - dort kann ONNX **prinzipiell nicht** laufen. `onnxruntime-node` liefert vorgebaute Binaries, die gegen **glibc** gelinkt sind (`libstdc++.so.6`, `GLIBC_2.x`); auf musl installieren sie sich scheinbar erfolgreich und scheitern dann beim Laden. Das ONNX-Image nutzt deshalb eine **Debian-Basis**: `docker build -f docker/Dockerfile.onnx -t pikdame-onnx .`
  - Gleiche UID/GID (10001) wie das Standard-Image - ein vorhandenes Daten-Volume funktioniert beim Wechsel weiter
  - Neue Variable **`PIKDAME_MODELS_DIR`**: Modelle können auf ein Volume gelegt und **ohne Image-Neubau** ausgetauscht werden
  - Das Standard-Image bleibt unverändert schlank (kein ONNX, keine Modelle)
- **Laute Diagnose statt stillem Fallback**: Ist `PIKDAME_ONNX=1` gesetzt, aber die Laufzeit oder eine Modelldatei fehlt, sagt der Server das jetzt unübersehbar im Log (und spielt sicher mit der Heuristik weiter). Bei Erfolg wird das geladene Modell protokolliert
- **Dokumentation des Trainings-Outputs** (`docs/developer/rl-training.md`): Was `approx_kl`, `value_loss`, `policy_gradient_loss`, `entropy_loss`, `explained_variance`, `clip_fraction` & Co. bedeuten, welche Werte gesund sind und was sie im Fehlerfall verraten - plus ein Diagnose-Leitfaden

### Fixed
- **Die Bewertung eines trainierten Modells war irreführend.** `eval_onnx.py` gab nur den mittleren Episoden-Reward aus. Dieser ist aber **relativ** (eigene Punkte minus die des **besten** von drei Gegnern, plus ±1 am Spielende) und damit gegen gleich starke Gegner **strukturell negativ** - ein Wert nahe null ist gar nicht erreichbar. Zum Vergleich gemessen: Der **heuristische Bot selbst** erreicht in genau diesem Schema **−5,37** (medium) bzw. **−5,17** (zen). Ein Modell bei −2,3 ist also **deutlich besser** als der Bot, gegen den es spielt. `eval_onnx.py` gibt jetzt zusätzlich die **Siegquote** (25 % = gleichauf) samt Standardfehler aus und erklärt die Einordnung direkt in der Ausgabe

## [1.61.0] - 2026-07-12

### Added
- **Vollständige Dokumentation** (Sphinx + Markdown/MyST, gebaut auf Read the Docs) im Unterordner `docs/` - bewusst im selben Repo, damit Doku und Code nie auseinanderlaufen. Struktur: Overview, Getting started (Docker, Compose-Stack mit automatischem TLS/ACME, Kubernetes, lokal), Admin-Handbuch (Konfiguration, **Backup & Restore inkl. erprobter Wiederherstellungs-Übung**, ONNX-Bots, Ops-Runbook), Developer Guide (Architektur, WebSocket-Protokoll, Bots, Contributing), FAQ, Roadmap und Releases
- **Automatisch aus dem Code generierte Doku-Teile** (`npm run docs:gen`): die Tabelle aller Umgebungsvariablen, das WebSocket-Protokoll und sämtliche Spielkonstanten (Kartenzahl, Punktwerte, Kombinations-Grenzen, Punkteschwelle) werden direkt aus dem Quelltext extrahiert - sie können also nicht veralten. **CI prüft das** (`npm run docs:check`): Wer eine Konstante, eine Variable oder eine Protokoll-Nachricht ändert, ohne die Doku neu zu generieren, bekommt einen roten Build
- Bestehende Anleitungen (`OPERATIONS.md`, `RL_TRAINING.md`) werden eingebunden statt dupliziert

## [1.60.0] - 2026-07-12

### Changed
- ONNX-Training: Korrektur fehlender Dependencies
- ONNX-Training: Resume-Modus hinzugefügt. Die SB3-Checkpoints werden nun immer genutzt, wenn sie im models-Ordner liegen.

## [1.59.0] - 2026-07-12

### Performance
- **Akkuschonung auf dem Handy** (vier echte Stromfresser abgestellt):
  - **Display bleibt nur noch wach, wenn DU am Zug bist.** Bisher wurde die Bildschirmsperre während der gesamten Partie verhindert - das Display leuchtete also auch dann mit voller Helligkeit, wenn man minutenlang auf Mitspieler oder Bots wartete. Das war mit Abstand der größte Verbraucher. Jetzt darf das Handy beim Warten wie gewohnt dimmen und einschlafen; bist du dran, bleibt der Bildschirm zuverlässig an (und du bekommst ohnehin eine Benachrichtigung)
  - **Sekundentakt-Timer läuft nur noch, wenn wirklich ein Countdown aktiv ist.** Vorher weckte die App die CPU *jede Sekunde* - dauerhaft, auch in der Lobby, am Rundenende, bei ausgeschaltetem Zug-Timer und im Hintergrund. Jetzt startet und stoppt er sich selbst
  - **Audio-Hardware wird schlafen gelegt.** Der Audio-Kontext blieb nach dem ersten Ton dauerhaft aktiv (und hielt damit die Audio-Einheit in Betrieb). Jetzt wird er nach kurzer Stille - und sofort beim Wechsel in den Hintergrund - suspendiert und beim nächsten Ton automatisch wieder aufgeweckt
  - **Endlos-Animationen stoppen im Hintergrund** (pulsierender Nachziehstapel, Anlege-Ziel, aktiver Gegner): Sie laufen nicht mehr weiter, wenn niemand hinsieht. Zusätzlich wird die Systemeinstellung „Bewegung reduzieren" respektiert

## [1.58.0] - 2026-07-12

### Changed
- **Session-Limit von 200 auf 500 angehoben.** Das alte Limit lag exakt auf dem Zielwert - die 201. Partie wurde bereits mit „Server ist voll" abgewiesen. Messungen (neuer `scripts/load-test.js`) zeigen, dass selbst 500 parallele Partien sauber laufen. Weiterhin über `PIKDAME_MAX_SESSIONS` einstellbar

### Performance
- **Zustands-Broadcasts werden jetzt gebündelt** (Coalescing): Ein einzelner Bot-Zug löste bisher bis zu 4 komplette Zustands-Sendungen pro Mitspieler aus (Ziehen, Auslegen, Anlegen, Abwerfen) - obwohl niemand die Zwischenzustände sieht, weil sie im selben Verarbeitungsschritt entstehen. Jetzt wird pro Schritt nur noch der finale Zustand gesendet: **75 % weniger Nachrichten und 63 % weniger übertragene Daten** pro Bot-Zug, bei identischer Sichtbarkeit für die Spieler. Die kanonische Sortierung der Auslagen bleibt bewusst synchron (sie ist Spielzustand, kein Netzwerkdetail)
- Gemessen bei **200 parallelen Partien** (je 1 Mensch + 3 Bots): Event-Loop-Latenz im **Median 0 ms**, p95 1 ms, p99 1 ms; ~88 MB Arbeitsspeicher (~68 KB pro Partie). Die Reaktionszeit für Spieler bleibt damit auch unter Volllast unbeeinträchtigt

### Internal
- Neues Lasttest-Werkzeug `scripts/load-test.js` (misst Event-Loop-Latenz, Broadcast-Volumen und Speicher bei N parallelen Partien)

## [1.57.1] - 2026-07-12

### Added
- Bestätigungs-Meta-Tag für die Bing Webmaster Tools eingebunden (`msvalidate.01`) - damit lässt sich der Seitenbesitz bei Bing verifizieren, Sitemap einreichen und die Indexierung anstoßen (deckt auch DuckDuckGo ab)

## [1.57.0] - 2026-07-12

### Added
- **Suchmaschinen-Optimierung (SEO)**, damit das Spiel über Begriffe wie „Pik Dame spielen", „Kartenspiel Rommé" oder „Rommé" gefunden wird:
  - Aussagekräftiger Seitentitel und Meta-Description (statt nur „Pik Dame")
  - Open-Graph- und Twitter-Card-Vorschau (schöne Vorschaukarte beim Teilen in WhatsApp, Signal & Co.)
  - Strukturierte Daten (JSON-LD): `VideoGame` (Genre, Spielerzahl, kostenlos) und eine `FAQPage` mit den häufigsten Fragen - Google kann daraus direkt Antworten anzeigen
  - Canonical-URL und Robots-Meta
  - Sichtbarer, aufklappbarer Einsteiger-/Suchtext in der Lobby („Pik Dame spielen - das Rommé-Kartenspiel kostenlos online") mit Erklärung, Punktetabelle und Hinweisen zum Spielen mit Freunden. Ohne echten Text sieht Google nur eine leere App-Hülle
  - `sitemap.xml` und erweiterte `robots.txt` (mit Sitemap-Verweis)

### Fixed
- Zeitbomben-Test entschärft: Der Test der Tages-Challenge nutzte feste Datumsangaben und schlug fehl, sobald diese aus dem 7-Tage-Fenster fielen. Er rechnet jetzt relativ zum heutigen Datum

## [1.56.1] - 2026-07-09

### Added
- „Spiel aufgeben" wird jetzt auch am **Rundenende in der Punkteübersicht** angeboten - man muss also nicht extra ins laufende Spiel zurück, um die Partie zu beenden. Gleiche Abstimmung wie sonst (alle aktiven Spieler müssen zustimmen)

### Docs
- **Kartenverteilung/Fairness dokumentiert** (README-Abschnitt, ausführlicher Code-Kommentar an `shuffle`, kurze Zeile in den Spielregeln DE+EN): Vor jeder Runde wird ein komplett neues 110-Karten-Deck **fair und unverzerrt per Fisher-Yates** gemischt (Standard-Zufallsmischen) und reihum ausgeteilt. Es gibt **bewusst kein Ausbalancieren** der Hände - das wäre in Wahrheit unfair. Die Fairness liegt in der Gleichverteilung: Jeder hat in jeder Runde exakt die gleiche Chance auf die guten Karten; einzelne Runden entscheidet Glück, über viele gleicht es sich aus. Die Tages-Challenge nutzt einen deterministischen Seed, damit alle weltweit dasselbe Deck erhalten

## [1.56.0] - 2026-07-09

### Changed
- „Aufgeben" beendet jetzt das **ganze Spiel** statt nur die laufende Runde - und heißt entsprechend überall **„Spiel aufgeben"**. Stimmen alle aktiven Spieler zu (Abstimmung wie zuvor), wird die Partie **sofort abgebrochen**: Endbildschirm mit dem aktuellen Punktestand, **kein Sieger**, und das Spiel wird **nicht** als abgeschlossene Partie gewertet (keine Statistik/Erfolge). Von dort geht es per 🏠 zurück ins Hauptmenü oder per Rematch in eine neue Partie. Regeltext, Button, Bestätigung und Hinweise entsprechend angepasst

## [1.55.0] - 2026-07-09

### Changed
- Aufgeben ist jetzt eine **Abstimmung** statt eines Alleingangs: Tippt jemand auf 🏳️, wird das als Votum fürs Aufgeben gewertet, und **alle aktiven Spieler werden gefragt** (sichtbarer Hinweis-Toast „Aufgeben vorgeschlagen – tippe 🏳️ zum Zustimmen"). Die Runde endet erst, wenn **alle verbundenen Mitspieler** zustimmen (analog zur Pause). Der Aufgeben-Button zeigt den Stimmenstand (z. B. „🏳️ Aufgeben (1/2)"); ein Votum lässt sich auch wieder zurückziehen. Ist man der einzige verbundene Mensch (Rest Bots), gibt der eine Tipp wie bisher sofort auf. Trennt sich ein Mitspieler, während ein Votum läuft, wird neu ausgewertet. Wertung unverändert: alle wie normale Mitspieler, kein Gewinner-Bonus

## [1.54.5] - 2026-07-09

### Fixed
- Anlegen an den falschen Stapel: Wählte man eine Handkarte aus und tippte auf eine unpassende Auslage, kam korrekt „passt nicht" - die Karte wurde aber trotzdem sofort abgewählt, sodass man sie neu selektieren musste, um sie einem anderen Stapel zuzuweisen. Die Auswahl wird jetzt **nicht mehr voreilig beim Tippen** geleert, sondern erst, wenn die Karte die Hand tatsächlich verlässt (erfolgreiches Anlegen/Auslegen/Abwerfen). Ein abgelehnter Versuch lässt die Karte ausgewählt - sie kann direkt auf einen anderen Stapel gelegt werden, ohne neu zu selektieren. Gilt genauso für „Auslegen" und Mehrfach-Anlegen

## [1.54.4] - 2026-07-09

### Fixed
- Diagnose für verlorene Statistiken: Beim Start prüft der Server jetzt, ob das (gemountete) Datenverzeichnis wirklich **beschreibbar** ist, und schreibt das Ergebnis deutlich ins Log. Häufigste Ursache für „Statistiken nach Neustart weg" ist ein Volume, das **root** gehört, während die App als non-root-User (UID 10001) läuft - Schreibvorgänge scheitern dann still. Ist das Verzeichnis nicht beschreibbar, erscheint jetzt eine unübersehbare Warnung samt Behebung (`docker run --rm -v <projekt>_pikdame-data:/d alpine chown -R 10001:10001 /d`)
- Robustheit: `flushSync` beim Graceful Shutdown schreibt jetzt auch dann, wenn gerade ein asynchroner Write „in der Luft" ist - schließt eine seltene Race Condition, bei der die allerletzte Änderung vor dem Beenden verloren gehen konnte

## [1.54.3] - 2026-07-09

### Internal
- Gameplay-Theorie gemessen (kein Verhalten geändert): „Wenn ich die Ablage nehmen könnte, aber schon einen Drilling habe, lieber vom Nachziehstapel ziehen (um andere Kombinationen zu vervollständigen), sofern der Stapel klein ist." Als abschaltbaren Seam eingebaut und per Selbstspiel-A/B getestet (5000 Partien, 4× Zen): Win-Share 46,1 % (z=−5,56), Score-Δ **−32,9** – **deutlich schlechter**. Wiederkehrende Erkenntnis: Eine garantierte Ablage-Kombination auszuschlagen, um auf einen Zug zu spekulieren, kostet ~30 Punkte (auch bei einem „redundanten" Drilling ist das Auslegen echter Fortschritt Richtung Ausmachen). Standardverhalten bleibt unverändert

## [1.54.2] - 2026-07-09

### Fixed
- Statistiken (Spielerprofile, Erfolge, Server-Statistik) konnten nach einem Server-Neustart verloren gehen: Der Server nutzt für sein Datenverzeichnis die Variable `PIKDAME_DATA_DIR`, die Stores (players.json, stats.json, challenges.json, games.json sowie der SQLite-Konten-Fallback) haben diese aber ignoriert und fest `…/data` verwendet. Lief das in der Produktion auseinander, schrieben die Stores in ein nicht dauerhaftes Verzeichnis. Jetzt respektieren **alle** Stores dasselbe `PIKDAME_DATA_DIR` wie der Server - Server und Statistik-Dateien liegen garantiert im selben (persistenten) Verzeichnis. Persistenz Ende-zu-Ende verifiziert (Aufzeichnen → Flush → Neustart → Laden)
- Zusätzliche Absicherung: Bei einem unerwarteten Fehler (uncaughtException/unhandledRejection) werden gepufferte Schreibvorgänge jetzt sofort auf die Platte geschrieben, damit auch bei einem Absturz kurz vor dem Beenden nichts verloren geht (der reguläre Graceful-Shutdown-Flush bei SIGTERM war bereits vorhanden)

## [1.54.1] - 2026-07-09

### Internal
- Gameplay-Theorie gemessen (kein Verhalten geändert): „Wenn ein Gegner bereits einen Joker ausgelegt hat, kann man ♠Bube/♠König eher abwerfen." Als abschaltbare Stellschraube eingebaut und per Selbstspiel-A/B getestet (5000 Partien, 4× Zen): Win-Share 50,3 % (z=0,48), Score-Δ +2,7 – **kein signifikanter Effekt**. Die Idee ist plausibel und lehnt sich minimal ins Positive, ist aber statistisch Rauschen; das Standardverhalten bleibt unverändert (die Vorsicht bei Damen jeder Farbe bleibt ohnehin bestehen)

## [1.54.0] - 2026-07-09

### Added
- Nach Spielende gibt es neben „Neue Partie (Rematch)" jetzt auch einen Button **🏠 Hauptmenü**, der zurück zum Startbildschirm führt

### Changed
- Wird die App über einen geteilten Link mit Spiel-Code (`?session=…`) geöffnet, wird „Neues Spiel erstellen" ausgeblendet und der Code vorausgefüllt - man will dann ja beitreten, nicht ein neues Spiel starten
- Lobby: Der Start-Button heißt jetzt schlicht „Spiel starten" (der Zusatz „(fehlende Plätze = Bots)" ist entfallen)
- Lobby-Statistik neu gestaltet: Statt einer auf dem iPhone stark gequetschten 6-Spalten-Tabelle gibt es jetzt pro Spieler eine übersichtliche Karte; die Erfolge werden als gut lesbare Chips (Emoji + Name) angezeigt statt in einer winzigen Spalte

## [1.53.3] - 2026-07-09

### Internal
- Datengetriebene Tuning-Werkzeuge ergänzt (kein Spielverhalten geändert): neuer A/B-Selbstspiel-Harness `scripts/sim-ab.js` (Varianten- gegen Baseline-Sitze in denselben Partien) plus zwei abschaltbare, sanitisierte Bot-Stellschrauben (`queenDumpMaxHand`, `earlyDrawBiasTurns`), beide standardmäßig aus. Zwei Messungen (je 5000 Partien, 4× Zen): Pik-Dame-Notabwurf ab Handgröße 5 statt 6 → kein messbarer Effekt (z=0,34); die ersten Züge den Nachziehstapel bevorzugen → deutlich schlechter (−30 Punkte, z=−7,71). Daher keine Änderung der Defaults
- Totes Konstrukt `URGENT_DISCARD_HAND_SIZE` (=8) entfernt: Es war seit Längerem nicht mehr in der Abwurf-Logik verwendet (die Pik Dame wird ohnehin gehalten, solange es Alternativen gibt), stiftete aber Verwirrung über die tatsächliche Schwelle. Tests entsprechend angepasst

## [1.53.2] - 2026-07-09

### Fixed
- Bots mit weniger als 3 Karten auf der Hand nutzen den Pik-Dame-Emote (🎉/😱) nicht mehr – ein kurz vorm Ausmachen stehender Bot jubelt bzw. erschrickt jetzt nicht mehr. Andere Emotes bleiben unverändert

## [1.53.1] - 2026-07-09

### Changed
- Die (bisher unsichtbare) „Doppel-Satz-Regel" wurde vollständig entfernt: Man darf jetzt jederzeit einen **zweiten Satz gleichen Werts** eröffnen, statt an den bestehenden anlegen zu müssen. Diese Familienregel war seit v1.3.0 im Code, stand aber nicht in den sichtbaren Spielregeln – und war die eigentliche Ursache des Aufnahme-Regelbruchs aus v1.53.0. Wichtig bleibt nur: Mit einer aus der Ablage aufgenommenen Karte muss sofort eine neue Kombination (Drilling **oder** Folge) gelegt werden. Bots erzeugen bei Bedarf jetzt ebenfalls zweite Sätze; die Aufnahme-Absicherung greift weiterhin (Regressionstest: 0 ungelegte Aufnahmen)

## [1.53.0] - 2026-07-09

### Fixed
- Regelbruch behoben: Ein Bot nahm gelegentlich eine Karte aus dem Ablagestapel (z. B. Kreuz-Ass), legte sie aber nicht sofort aus, sondern warf eine andere Karte ab. Ursache war ein Widerspruch zweier Regeln: „Aufnehmen erlaubt, wenn die Karte eine neue Kombination bilden kann" gegen die Doppel-Satz-Regel („du hast schon einen Satz dieses Werts – lege dort an"), wobei das Anlegen scheiterte, weil die Farbe im Satz schon zweimal (Zwei-Deck-Maximum) vorhanden war. Jetzt darf die **Pflicht-Aufnahmekarte** ausnahmsweise einen zweiten Satz gleichen Werts eröffnen, wenn der bestehende Satz sie nicht aufnehmen kann – und der Bot legt die aufgenommene Karte garantiert sofort aus (mehrfach abgesichert). Betrifft auch Menschen, die in dieser Konstellation sonst festsaßen

## [1.52.3] - 2026-07-07

### Fixed
- „Weiterspielen"-Button wird nur noch angezeigt, wenn das Spiel mit dem gemerkten Code wirklich noch existiert. Der Code wird lokal gespeichert, die Sitzungen liegen aber im Arbeitsspeicher des Servers und verschwinden bei Neustart/Ablauf – dadurch bot der Button oft ein totes Spiel an und man bekam beim Klick „Kein Spiel mit diesem Code gefunden". Jetzt fragt der Client beim Start kurz beim Server nach (neue checkSession-Prüfung, mit derselben Missbrauchs-Drosselung wie beim Beitreten) und blendet den Button nur bei einer noch laufenden Partie ein; ein veralteter Code wird verworfen

## [1.52.2] - 2026-07-07

### Fixed
- Regeltext korrigiert (DE + EN): (1) Die unsinnige Passage „Einzige Ausnahme: Tauschst du mit deiner letzten Handkarte einen Joker aus deiner Auslage, endet die Runde sofort." entfernt – ein Joker-Tausch beendet die Runde nicht (ausgemacht wird nur durch verdecktes Abwerfen der letzten Karte). (2) Die Punkte-Übersicht ist jetzt sauber als Liste formatiert (je ein Punkt pro Zeile) statt als eine überladene Zeile. (3) Die Leerstapel-Regel klargestellt: Der Ablagestapel wird nur nachgemischt, solange dafür noch Karten da sind – kannst du weder nachziehen noch die oberste Ablagekarte aufnehmen, endet die Runde und wird gewertet

## [1.52.1] - 2026-07-07

### Fixed
- Bot-Schwierigkeit wird jetzt auch Nicht-Organisatoren angezeigt – schreibgeschützt, aber klar sichtbar – **sowohl in der Lobby als auch im Spiel**. Vorher war der Schwierigkeits-Badge im Spiel nur für den Organisator sichtbar. Für Nicht-Hosts ist der Badge nicht antippbar (voller Kontrast statt blasser „deaktiviert"-Optik), und ein Tooltip zeigt die Stufe im Klartext (z. B. „Schwierigkeit: Zen-Meister")

## [1.52.0] - 2026-07-07

### Changed
- Bot-Schwierigkeit ist jetzt **pro Bot** in der Lobby einstellbar (Tipp auf den Schwierigkeits-Badge in der Sitzordnung) und wird pro Bot im geteilten Zustand angezeigt. Die globale Einstellung wurde entfernt. Jeder Bot startet standardmäßig auf **Zen-Meister** und kann einzeln auf Anfänger/Fortgeschritten/Zen gestellt werden

### Internal
- Aufräumen (keine Verhaltensänderung): inline-`require`s für StateEncoder/MoveLogger in GameManager nach oben gezogen (kein zirkulärer Import), der `botDifficulty || 'zen'`-Fallback in einen Helfer `botDifficultyOf()` ausgelagert, der doppelte Pik-Dame-Reaktionsblock zu `_celebratePikDame()` zusammengefasst und das mehrfach genutzte „verbundene Menschen"-Filter in `_connectedHumans()` gebündelt (Host-/Pause-/Bereit-Gate)

## [1.51.0] - 2026-07-07

### Added
- Pause-Modus im laufenden Spiel: Jeder Mitspieler kann über den ⏸️-Button eine Pause vorschlagen. Sobald **alle** verbundenen Menschen zustimmen, friert das Spiel ein (Bots ziehen nicht, der Zug-Timer stoppt, Aktionen sind gesperrt) und ein Pause-Overlay erscheint. Fortsetzen funktioniert genauso – erst wenn alle „Fortsetzen" drücken, geht es weiter. Trennt sich jemand, blockiert er die Abstimmung nicht

### Fixed
- Lobby: Nicht-Hosts sahen die vom Organisator gewählten Einstellungen nicht – die Regel-Bedienelemente wurden nie aus dem Server-Zustand befüllt. Hausregeln (Schwierigkeit, Hand-aus, 1000-streng, Zug-Timer) werden jetzt für alle live aus dem geteilten Zustand angezeigt und vom Host live synchronisiert
- Lobby: Die gewählte Bot-Schwierigkeit (z. B. Zen-Meister) wurde nicht auf die Bots übertragen – sie hatten „Fortgeschritten". Ursache: Die in der Lobby vorbefüllten Bots wurden mit dem alten Standard erstellt, und die Auswahl aktualisierte sie nie. `setHouseRules` setzt die Schwierigkeit jetzt auf **alle** vorhandenen Bots, und der Standard wurde auf „Zen-Meister" angeglichen (passend zur Auswahl-Vorgabe)

## [1.50.0] - 2026-07-07

### Changed
- Menschen-Zug-Logging (human-moves.jsonl) auf ein best-practice, selbstbeschreibendes Format umgestellt. Jede Zeile enthält jetzt drei Sichten derselben Entscheidung plus das Ergebnis: (1) `state` – der **rohe, menschenlesbare Spielzustand aus Spielersicht** (die echten Handkarten, Ablage-Top, Auslagen mit Karten, Gegner-Kartenzahlen und öffentlich bekannte Karten, Stapelgrößen); (2) `move` – die **deserialisierte Aktion** (z. B. `{type:"discard", card:"QS"}` statt nur eines Enum-Index); (3) `obs`/`action`/`mask` – der kodierte Netz-Input fürs direkte Training. So sind die Logs lesbar, überprüfbar UND encoder-unabhängig (ein verbesserter StateEncoder kann alte Aufzeichnungen neu kodieren, weil der Rohzustand erhalten ist). Karten werden als Kürzel `Rang+Farbe` gespeichert (`QS`, `10H`, Joker `JK`). Datenschutzerklärung (DE+EN) entsprechend präzisiert (anonyme Spielverlaufsdaten inkl. Karten, weiterhin ohne Name/Konto/Gerät/IP). Schema vollständig in docs/RL_TRAINING.md dokumentiert. **Hinweis:** Bereits gesammelte Logs im alten Format werden dadurch obsolet (bewusst in Kauf genommen)

## [1.49.1] - 2026-07-07

### Fixed
- Runde endet jetzt automatisch, wenn niemand mehr etwas tun kann: Ist der Nachziehstapel leer und nicht nachmischbar (Ablage ≤ 1 Karte) und der Spieler kann die oberste Ablagekarte nicht nehmen, wird die Runde sofort zu Zugbeginn beendet und normal gewertet. Vorher wurde das nur beim aktiven Ziehen erkannt - einem Menschen, dem die (unmögliche) Zieh-Aktion gar nicht angeboten wird, hing der Tisch endlos
- Lobby-Start nur mit aktiver Bereitschaft: Die Start-Prüfung zählt jetzt alle am Tisch sitzenden Menschen, nicht nur die verbundenen. Wer die App minimiert (und damit die Verbindung verliert), verliert seine Bereitschaft und muss nach der Rückkehr erneut „bereit" drücken - das Spiel startet nicht mehr hinter dem Rücken eines minimierten Spielers. Kehrt ein getrennter Lobby-Spieler bis zum Ablauf der Übernahmefrist nicht zurück, wird sein Platz frei (Bot rückt nach), damit die Lobby nicht ewig blockiert

### Docs
- docs/RL_TRAINING.md: Struktur der human-moves.jsonl vollständig dokumentiert (Feld-Tabelle mit Bedeutung; Encoding via StateEncoder). Der Melding-/Anlege-Punkt ist jetzt ehrlich eingeordnet: bewusst heuristisch, kein Flaschenhals (greedy-Auslegen ist nahezu optimal, eine ausgefeilte Variante war messbar schlechter); die strategische Tiefe steckt im trainierten Ziehen/Abwerfen

## [1.49.0] - 2026-07-07

### Added
- Organisator-Rolle in der Lobby: Der erste beigetretene Mensch ist der Organisator. Nur er kann die Einstellungen ändern - Spieleranzahl, Sitzordnung/Geber, Bot-Schwierigkeit, Hausregeln und den Spielstart. Für alle anderen sind die Einstellungen jetzt schreibgeschützt (mit Hinweis „🔒 Nur der Organisator kann die Einstellungen ändern."), serverseitig erzwungen. Trennt sich der Organisator kurz, übernimmt vertretungsweise ein anderer verbundener Mensch; kommt der Organisator zurück, erhält er die Rolle wieder

### Changed
- Regeln klarer formuliert: Wenn Nachzieh- und Ablagestapel erschöpft sind und niemand mehr etwas tun kann (oder sich lange nichts tut), endet die Runde und wird **ganz normal** gewertet - ausgelegte Karten plus, restliche Handkarten wie gewohnt **minus** (Pik Dame 100!), nur der Gewinner-Bonus entfällt. (Die Wertung selbst war bereits korrekt; jetzt steht es explizit in den Regeln.)

## [1.48.1] - 2026-07-07

### Added
- Reichere situative Bot-Reaktionen, damit die Bots menschlicher wirken (reine Präsentation, keinerlei Einfluss aufs Spiel): Wer einen dicken Ablagestapel schlucken muss, seufzt (😅); eine wertvolle Auslage bringt einen kleinen Stolz-Moment (😎); ein „Hand aus" (Ausmachen im allerersten Zug) verblüfft den ganzen Tisch (😲); und zieht sich eine Runde ewig ohne neue Auslage, gähnt gelegentlich ein Bot (😴). Alles weiterhin über die bestehende Emote-Drosselung (max. ~1 Alltagsreaktion pro Bot alle 5 s, Höhepunkte dürfen sie durchbrechen)

## [1.48.0] - 2026-07-07

### Added
- Lobby-Sitzordnung zeigt jetzt auch die Bots: Freie Plätze werden schon in der Lobby mit Bots vorbelegt, sodass man Bots genau wie Mitspieler per ▲/▼ sortieren (und den Geber festlegen) kann. Kommt eine Person per Einladungscode dazu, ersetzt sie einen Bot AN DESSEN PLATZ - die Sitzordnung bleibt erhalten. Beim Ändern der Spieleranzahl werden Bots automatisch auf- bzw. abgebaut (Menschen bleiben erhalten)

### Fixed
- Rematch mit mehreren Spielern: Der 2. Spieler blieb hängen und kam nicht in die neue Lobby. Ursache war ein über der Lobby klebendes Ergebnis-Overlay bei allen, die den Rematch-Button nicht selbst gedrückt hatten - beim Wechsel zurück in die Lobby wird es jetzt zuverlässig ausgeblendet

## [1.47.4] - 2026-07-07

### Changed
- Datenschutzerklärung ergänzt (DE + EN): Neuer Punkt zum anonymisierten Aufzeichnen von Spielzügen zur Verbesserung der Computergegner - ausschließlich Zahlenwerte des Spielzustands, ohne Name, Konto-/Gerätekennung oder IP, nicht auf die Person rückführbar, keine Weitergabe an Dritte (Art. 6 Abs. 1 lit. f DSGVO). Hintergrund: Das Menschen-Zug-Logging ist seit v1.47.3 standardmäßig aktiv
- README aktualisiert: drei Bot-Stufen (Anfänger/Fortgeschritten/Zen) statt vier, „Schwer" entfernt, Testzahl auf 223, KI-Abschnitt nennt jetzt easy=Heuristik und den Warmstart aus menschlichen Gewinnpartien

## [1.47.3] - 2026-07-07

### Changed
- Lobby: Die Versionsanzeige zeigt jetzt nur noch „v x.y.z" statt „Version x.y.z"
- Lobby: Der GitHub-Link ist jetzt nur noch das Logo (Text „Open Source auf GitHub" entfernt), mit Barrierefreiheits-Label
- Menschen-Zug-Logging (für das Imitation-Learning-Training) ist jetzt STANDARDMÄSSIG AN. Zum Abschalten PIKDAME_LOG_GAMES=0 (bzw. false/off) setzen. Docker-Kommentare und Doku entsprechend aktualisiert

## [1.47.2] - 2026-07-06

### Fixed
- Changelog-Anzeige rendert jetzt auch Links: Markdown-Links [Text](https://…) UND rohe http(s)-Adressen werden anklickbar (in neuem Tab, mit rel=noopener). Nur http/https werden verlinkt - z. B. javascript: bleibt unverlinkt, kein XSS-Risiko

### Changed
- Docker: klargestellt und dokumentiert, dass der data-Ordner (Sitzungsdaten, optionale SQLite, und ggf. human-moves.jsonl) automatisch angelegt und im benannten Volume pikdame-data persistiert wird. Für den direkten Zugriff vom Host ist in beiden compose-Dateien jetzt eine auskommentierte Bind-Mount-Alternative plus ein docker-cp-Hinweis hinterlegt; ein auskommentiertes PIKDAME_LOG_GAMES=1 zeigt, wo man das Menschen-Logging einschaltet. Der sichere Default (Named Volume, read-only Root-FS) bleibt unverändert

## [1.47.1] - 2026-07-06

### Added
- Menschen-Zug-Logs enthalten jetzt deutlich mehr trainingsrelevante Infos pro Zug: Platzierung (rank), Endpunktzahl, Gewinner-Punktzahl, Spieler-/Runden-/Zug-Anzahl, aktuelle Runde/Zugnummer, eigene Handgröße, gegnerische Handgrößen und ob eine Stapelaufnahme legal war - so kann das Training Züge gewichten oder filtern statt nur blind Gewinner zu klonen
- train.py berücksichtigt Menschendaten jetzt AUTOMATISCH: Liegt data/human-moves.jsonl vor, startet jede Stufe mit einer Behavioral-Cloning-Vorphase (abschaltbar per --no-human-data). Die Datei gehört nach <repo>/data/human-moves.jsonl

### Changed
- Menschen-Zug-Logs werden standardmäßig minifiziert abgelegt (kompaktes JSON, Beobachtungen auf 4 Nachkommastellen gerundet, Maske als 0/1) - deutlich kleinere Dateien ohne Informationsverlust fürs Training

### Fixed
- Changelog-Anzeige interpretiert **fett** (und *kursiv*) jetzt korrekt statt die Sternchen roh anzuzeigen

### Investigated, not shipped
- Zurückhalten hoher Melds (Damen-Satz / Pik-Folge neben der Damen-Position), um dem Gegner das Anlegen der Pik Dame (100 Punkte) zu verwehren: Die Überlegung ist berechtigt, aber im Selbstspiel klar gemessen negativ - das Zurückhalten kostet den Bot mehr (nicht gebankte Punkte, riskante Karten in der Hand), als der gelegentliche verschenkte Layoff schadet (breite Variante −20 Punkte/6,7σ, chirurgische Variante nur bei fast fertigem Gegner immer noch −5/1,5σ). Nicht ausgeliefert; der Bot legt hohe Melds weiterhin früh aus (das bankt sicher Punkte). Gegen menschliche Gegner, die die Pik Dame gezielt horten, könnte die Abwägung anders liegen - das ließe sich später mit echten Menschendaten prüfen

## [1.47.0] - 2026-07-06

### Added
- Aus Menschenspielen lernen (Imitation Learning): Mit PIKDAME_LOG_GAMES=1 zeichnet der Server jede menschliche Zieh- und Abwurfentscheidung über denselben StateEncoder auf, den das Netz nutzt, und schreibt sie am Spielende anonym nach data/human-moves.jsonl (nur kodierte Beobachtung, Aktion, Maske, anonyme Spiel-ID und ein „gewonnen"-Flag - keine Namen/Konten/Klarkarten). train.py kann diese Daten direkt berücksichtigen: --human-data startet eine Behavioral-Cloning-Vorphase (überwachtes Nachahmen der Gewinner-Züge), auf die dann PPO aufsetzt (SL→RL wie bei AlphaGo); --bc-only liefert ein reines Menschen-Imitations-Modell. Motivation: Ein nur gegen Bots trainiertes Netz überanpasst sich an Bot-Verhalten und wird für Menschen berechenbar - menschliche Gewinner-Züge bringen Stil und Unberechenbarkeit. Neuer Loader python/human_dataset.py, Doku-Abschnitt in docs/RL_TRAINING.md

## [1.46.2] - 2026-07-06

### Changed
- RL-Training erzeugt jetzt nur noch Netze für **Fortgeschritten** und **Zen**. Der Anfänger-Bot bleibt bewusst die handgeschriebene Heuristik: Reinforcement Learning optimiert auf Gewinnen und kann Schwäche nicht sinnvoll „trainieren". Ohne easy-Modell fällt ein Anfänger-Bot zur Laufzeit automatisch auf die Heuristik zurück (zufällige Abwürfe - der natürliche „macht Anfängerfehler"-Gegner). train.py, ONNX-Warmup, models/README und docs/RL_TRAINING.md entsprechend angepasst; die Doku erklärt zusätzlich, wie man bei Bedarf aus EINEM starken Netz per ε-greedy/Temperatur einen stufenlosen Schwierigkeitsregler ableiten könnte

## [1.46.1] - 2026-07-06

### Changed
- Aufräumen nach der Entfernung von „Schwer": Die Übergangs-Normalisierung von Alt-Werten („hard" → „Fortgeschritten") wurde entfernt - der Code kennt jetzt nur noch die drei echten Stufen (Anfänger/Fortgeschritten/Zen), ohne Kompatibilitäts-Weichen. Ein gespeichertes Spiel mit der alten „Schwer"-Stufe wird bewusst NICHT mehr umgesetzt (einmalige Ausnahme); ein solcher Bot spielt technisch weiterhin wie „Fortgeschritten", ist per Menü aber neu einzustellen. Toter Codepfad im Divergenz-Werkzeug ebenfalls entfernt

## [1.46.0] - 2026-07-06

### Changed
- Bot-Stufen umbenannt und auf drei reduziert: **Anfänger** (vorher „Leicht"), **Fortgeschritten** (vorher „Mittel") und **Zen-Meister**. Die interne Spiellogik bleibt gleich (Werte easy/medium/zen), nur die Anzeige ist klarer

### Removed
- Spielmodus „Schwer" (hard) komplett entfernt: Messungen (scripts/bot-divergence.js) hatten gezeigt, dass „Schwer" und „Mittel" bei Abwürfen zu 0,0 % unterschiedliche Entscheidungen trafen - also behavioral identisch waren (der einzige frühere Unterschied, der Damen-Notabwurf, fiel in v1.36.1 weg). Die Stufe bot keinen echten Mehrwert. Alt-Spiele oder gespeicherte Zustände mit „Schwer" werden automatisch als „Fortgeschritten" weitergeführt

## [1.45.3] - 2026-07-05

### Changed
- Trainings-Gegnerpools an eine gemessene Erkenntnis angepasst: Die Heuristik-Stufen sind weniger verschieden als gedacht. Neues Messwerkzeug scripts/bot-divergence.js zeigt - medium und hard treffen bei Abwürfen zu 0,0 % unterschiedliche Entscheidungen (behavioral identisch, seit der Damen-Notabwurf in v1.36.1 entfernt wurde), hard vs. zen unterscheiden sich in ~18 % der Abwürfe, easy ist zufällig. Es gibt also nur DREI wirklich verschiedene Stile (easy, medium≡hard, zen). Ein medium+hard-Pool wäre daher heimlich monoton; die Pools kombinieren jetzt die tatsächlich verschiedenen Stile. Fazit in docs/RL_TRAINING.md ergänzt: Der zen/hard-Unterschied liefert nur schmale, eindimensionale Vielfalt - für robusten Overfitting-Schutz ist die Self-Play-Liga der eigentliche Hebel, nicht der Heuristik-Mix

## [1.45.2] - 2026-07-05

### Changed
- RL-Training kann jetzt gegen einen gemischten Gegner-Pool laufen, verankert am bestehenden Zen-Meister: Der Env-Server akzeptiert per-Sitz-Schwierigkeiten, die Python-Umgebung eine feste Liste ODER einen bei jeder Episode neu gesampelten Pool. Die vier Trainingsstufen nutzen jetzt zen-verankerte Pools (z. B. hard trainiert gegen hard/hard/zen). Hintergrund: Ein fixer starker Referenzgegner liefert ein klares "ist das Netz besser als unser bester handgeschriebener Bot?"-Signal und verhindert Overfitting auf die Eigenheiten eines einzelnen Gegners - reines Training nur gegen Zen würde überanpassen. eval_onnx.py wertet standardmäßig gegen die Zen-Baseline aus; docs/RL_TRAINING.md erklärt Gegnerwahl, Baselines und den Self-Play-Liga-Ausbau als nächsten Schritt

## [1.45.1] - 2026-07-05

### Added
- Zug-Zähler: Am Spielende zeigt der Ergebnisbildschirm jetzt, wie viele Züge die ganze Partie gedauert hat (und über wie viele Runden) - eine schöne kleine Statistik zum Herzeigen

### Security
- Absicherung der neuen Bot-Steuerungsfelder (Zieh-Quelle, externer Abwurf, Rollout-Flags): Sie wählen ohnehin nur unter regulär erlaubten Aktionen (kein Zugriff auf verdeckte Karten) und wirken nur für Bot-Züge. Zusätzlich abgesichert, dass sie weder aus Client-Nachrichten (feste Handler, kein Feld-Kopieren) noch aus einem manipulierten/gespeicherten Spielstand eingeschleust werden können: Beim Wiederherstellen werden sie von allen Sitzen entfernt und beim Speichern nie mitgeschrieben (mit Tests für beide Wege)

### Changed
- Entwickler-Handbuch (CLAUDE.md) um das komplette RL/ONNX-Wissen ergänzt: Encoder-Parität, Steuerungs-Seams, Anti-Cheat-Absicherung, Messdisziplin (Winrate immer über Batches mit Standardfehler) und die als „untersucht, nicht ausgeliefert" dokumentierten Verfahren (Monte-Carlo, Rollout-Suche)

## [1.45.0] - 2026-07-05

### Changed
- RL-Agent lernt jetzt ZWEI Entscheidungen pro Zug statt nur den Abwurf: zusätzlich die Zieh-Quelle - verdeckt vom Stapel ziehen ODER den kompletten Ablagestapel nehmen (nur wenn regelkonform). Der Aktionsraum wuchs von 52 auf 54 (52 Abwurf-Typen + 2 Zieh-Aktionen), der Beobachtungsvektor um ein Entscheidungsphasen-Flag (376 → 377). Ziel: ein am Ende wirklich runder Bot, der auch die Stapel-Aufnahme optimal timing-t. Encoder, headless Env-Server und ONNX-Laufzeit (inkl. Zieh-Entscheidung) sind entsprechend erweitert; Auslegen bleibt heuristisch
- Trainings-Anleitung (docs/RL_TRAINING.md) auf Englisch, auf Ubuntu 24.04 und uv umgestellt (Python auf der jeweils höchsten vom ML-Stack unterstützten Version), inklusive RTX-5080-CUDA-Hinweisen
- Haupt-README um einen Abschnitt zu den KI-Bots (ONNX, Aktivierung per PIKDAME_ONNX) ergänzt
- Die exportierten .onnx-Modelle werden ab jetzt ins Repository aufgenommen (öffentliches Repo, sofort lauffähig) - nur die großen SB3-.zip-Checkpoints bleiben ausgeschlossen

## [1.44.0] - 2026-07-05

### Added
- Reinforcement-Learning-Trainingsgerüst für die Bots (neu, optional): Ein neuronales Netz kann die Abwurfentscheidung lernen und wird als ONNX-Datei je Bot-Stufe (easy/medium/hard/zen) exportiert. Trainiert wird gegen die ECHTE Spiel-Engine - ein headless Node-Env-Server (scripts/rl-env-server.js) treibt den realen GameManager, die Python-Umgebung (Gymnasium + MaskablePPO aus stable-baselines3) steuert ihn über eine stdio-JSON-Leitung. Dadurch lernt das Netz gegen die exakten Spielregeln statt gegen einen fehleranfälligen Nachbau. Kern-Bausteine: ein zustandsidentischer Encoder (game/StateEncoder.js, speist Training UND Laufzeit), das Trainingsskript (python/train.py) samt ONNX-Export, ein Prüf-Skript (python/eval_onnx.py) und eine ausführliche WSL2/Windows-11-Anleitung (docs/RL_TRAINING.md)
- ONNX-Inferenz zur Laufzeit, per Umgebungsvariable aktivierbar: Mit PIKDAME_ONNX=1 nutzen Bots das gelernte Netz für den Abwurf (game/OnnxPolicy.js, onnxruntime-node). Ohne die Variable - oder wenn Modell bzw. Laufzeit fehlen - spielen die Bots exakt wie bisher; jeder Fehler fällt lautlos auf die Heuristik zurück, der Standardpfad bleibt unverändert

### Changed
- Determinisierte Rollout-Suche (MCTS) aus v1.43.x wird NICHT produktiv geschaltet: In einer sauberen Batch-Messung über mehrere Hundert Partien blieb der Effekt klein und statistisch nicht belastbar (~+2 Gewinnrate-Punkte bei ~0,8 Sigma) - bei rund 500 ms Rechenaufwand pro Endspiel-Entscheidung. (Ein erster, vielversprechender Messwert von +8,5 Punkten/2,8 Sigma erwies sich bei größerer Stichprobe als günstige Varianz.) Das Modul bleibt als getestetes, per Flag aktivierbares Werkzeug im Code; der Weg nach vorn ist stattdessen das gelernte ONNX-Netz

## [1.43.1] - 2026-07-05

### Investigated, not shipped
- Monte-Carlo-Simulation über verdeckte Gegnerhände (200 Samples, konsistent mit der Kartenzählung): Ein neues, getestetes Modul (game/MonteCarlo.js) zieht aus dem öffentlichen Wissen den unsichtbaren Kartenpool, verteilt ihn regelkonform auf die Gegner und schätzt für jeden Abwurf-Kandidaten die Wahrscheinlichkeit, dass der nächste Spieler damit eine NEUE Kombination bilden könnte - genau die verdeckte Information, die keine Heuristik kennt. Im Selbstspiel gemessen (Batch-Varianz, mehrere Hundert Partien, Vier- UND Zweispieler): kein statistisch belastbarer Effekt (+0,6 Punkte bei 0,2 Sigma - reines Rauschen). Grund: Die bestehenden deterministischen Zen-Bausteine (Vorfilter für anlegbare Karten und Damen-Köder, erschöpfungsbewusstes Kombinations-Potenzial, dreifach gewichtete beobachtete Gegnerkarten) leiten dasselbe Signal bereits ab - MC berechnet es teurer neu, ohne neue Erkenntnis. Modul, Sampler und das A/B-Messwerkzeug (scripts/sim-bots.js --mc) bleiben getestet im Code für spätere, grundlegend andere Ansätze (z. B. vollständige Ausspiel-Rollouts bis Rundenende); die Produktion ist unberührt (nur aktiv, wenn ein Bot-Sitz das Flag ausdrücklich setzt, was ausschließlich das Sim-Werkzeug tut)

## [1.43.0] - 2026-07-05

### Added
- Joker-Ausstieg: Bots nutzten die Regel "letzte Handkarte gegen einen Joker aus der eigenen Auslage tauschen" bisher NIE - jetzt prüft jeder Bot ab Stufe Mittel bei jedem Zug, ob eine Handkarte exakt zu einem Joker-Slot in der eigenen Auslage passt (Rang UND Farbe), und tauscht. Bei der letzten Handkarte endet die Runde dadurch sofort - ein bisher komplett ungenutzter Gewinnzug
- Allgemeine Stapel-Risiko-Bewertung: Der bisherige Schutz galt nur der Pik Dame ("liegt sie versteckt im Stapel? Finger weg kurz vor Rundenende"). Jetzt vergleicht der Bot den Punktwert, auf dem er sitzen bleiben würde, MIT und OHNE die Stapelaufnahme (volle Anlege-Simulation) - jeder teure vergrabene Kartensatz (zwei Könige, ein einsames Ass) wird kurz vor Rundenende genauso gemieden wie früher nur die Dame
- Punktestand-Bewusstsein (Zen): Bei komfortablem Vorsprung in der laufenden Partie schützt der Zen-Meister ihn etwas konsequenter (gefährliche Karten werden noch ungerner gehalten); bei deutlichem Rückstand nimmt er etwas mehr Risiko in Kauf, um schneller aufzuholen. Bei ausgeglichenem Stand - inklusive jeder ersten Runde - bleibt das Verhalten exakt wie zuvor

### Investigated, not shipped
- Bewusstes Zurückhalten einer fertigen Kombination, um einem kurz vor dem Ausmachen stehenden Gegner keinen bekannten Anlege-Platz zu verschaffen, wurde gebaut und im Selbstspiel gemessen - das Ergebnis war eindeutig eine VERSCHLECHTERUNG (Winrate gegen "Schwer" fiel von ~30 % auf 17 %): Das Zurückhalten kostet mehr eigenes Tempo, als es dem Gegner nimmt. Per Ablationstest bestätigt und wieder entfernt, um keine Regression auszuliefern - der reine Erkennungsbaustein bleibt getestet im Code für spätere, klügere Anwendung

## [1.42.0] - 2026-07-05

### Changed
- Standard-Bot-Stufe ist jetzt der Zen-Meister - überall: beim Erstellen eines Spiels (Auswahlliste vorbelegt), beim Schnellstart, beim Auffüllen leerer Plätze UND als Vertretungs-Stärke, wenn ein getrennter Spieler vorübergehend vom Bot übernommen oder ein Zug nach Ablauf des Zug-Timers zu Ende gespielt wird. Wie gehabt pro Spiel und pro Bot jederzeit umstellbar

## [1.41.1] - 2026-07-05

### Fixed
- KRITISCH: v1.41.0 machte die App unbenutzbar - Browser und PWA blieben dauerhaft bei "Verbinde..." hängen. Ursache: Die neue Deal-Animation griff beim allerersten Initialisieren (noch vor dem ersten Server-Zustand) auf den Spielzustand zu und ließ das gesamte Client-Skript abstürzen. Behoben - und damit so etwas nie wieder passiert, startet ab jetzt bei jedem Testlauf der ECHTE Client in einer simulierten Browser-Umgebung (Lobby- und Spielzustand); jeder Fehler dieser Klasse lässt die CI sofort rot werden

## [1.41.0] - 2026-07-05

### Added
- Karten-Deal zum Rundenbeginn ist jetzt sichtbar: Die 15 Handkarten fliegen gestaffelt vom Nachziehstapel in den Fächer und landen exakt in ihrer Position - einmal pro Runde, unter einer Sekunde, aus bei "Bewegung reduzieren"
- Avatar-Chips: Jeder Spieler bekommt einen runden Avatar mit Initiale und einer stabilen, aus dem Namen berechneten Farbe (Bots zeigen 🤖) - gleiche Farbe auf jedem Gerät, in jeder Partie
- Neues Tischthema "Filz": klassisches Kartenspiel-Grün mit warmem Gold-Akzent, wählbar über die Erscheinungsbild-Umschalter (Zahnrad)
- Sieg-Konfetti regnet jetzt auch Kartensymbole: ♠ ♥ ♦ ♣ und die ♛ taumeln in den Deckfarben zwischen den bunten Schnipseln herab

### Changed
- Hinweis: Die Vibration bei "Du bist dran" gab es bereits (Teil des Zugsignals seit v1.28) - Wunsch Nr. 3 war also schon erfüllt

## [1.40.0] - 2026-07-05

### Added
- Spielregeln um einen Hausregeln-Abschnitt ergänzt (Bot-Schwierigkeit inkl. Einzelbot-Umstellung, ⏱ Zug-Timer, Hand-aus-Verdopplung, 1000 streng) - deutsch und englisch synchron
- Impressum & Datenschutzerklärung jetzt zusätzlich vollständig auf Englisch (Courtesy-Übersetzung unter dem deutschen Original; rechtlich maßgeblich bleibt die deutsche Fassung)
- Animierter Lobby-Auftritt: Das ♠-Emblem flippt mit dezentem Überschwung herein, der Titel steigt auf, ein einmaliger Glanz zieht durch - läuft genau einmal pro Laden, respektiert die Bewegungs-Reduzierung des Systems

### Fixed
- Regeltext ans tatsächliche Spiel angeglichen ("Offline-Kartenspiel-Prüfung"): Der letzte Abwurf beim Ausmachen liegt VERDECKT (stand nirgends), die Joker-Tausch-Ausnahme beim Ausmachen fehlte, "Hand aus" beschrieb noch die alte falsche Definition (allererster Zug der Runde statt "vorher nichts ausgelegt"), und das Nachmischen des Ablagestapels bei leerem Nachziehstapel war gar nicht erklärt - jetzt steht auch, dass die oberste Karte dabei liegen bleibt und wann eine Runde unentschieden endet

## [1.39.1] - 2026-07-05

### Added
- Startseite verlinkt das öffentliche GitHub-Repository im Fußbereich (mit GitHub-Symbol, öffnet in neuem Tab) - wie es sich für ein Open-Source-Projekt gehört

## [1.39.0] - 2026-07-05

### Added
- Bereitschafts-Check vor dem SPIELSTART (und vor jeder Revanche): Sitzen zwei oder mehr Menschen am Tisch, meldet sich jeder per 🖐️-Knopf bereit (Häkchen erscheint am Namen, Umentscheiden erlaubt) - der "Spiel starten"-Knopf zeigt "n/m bereit" und wird erst aktiv, wenn alle bestätigt haben; der Server erzwingt das zusätzlich. Solo gegen Bots startet wie gewohnt ohne Zeremonie. Nach einer Revanche melden sich alle frisch bereit

### Changed
- Auslagen liegen jetzt für alle identisch sortiert: Sätze nach Rang aufsteigend, Folgen nach ihrer Startkarte einsortiert (Joker zählen als das, was sie vertreten) - egal in welcher Reihenfolge ausgelegt wurde, und stabil ohne Springen bei jedem neuen Meld

## [1.38.0] - 2026-07-04

### Added
- Zen liest Verschmähtes mit: Zieht ein Spieler verdeckt, obwohl oben eine offene Karte lag, merkt sich der Zen diesen Rang - der Nachfolger konnte ihn (vermutlich) nicht gebrauchen. Solche Ränge gelten fürs Abwerfen gegen genau diesen Spieler als sicherer; bewusst nur ein schwaches Signal (Bluffs existieren), das die harte Evidenz aus Stapelaufnahmen nie übersteuert. Pro Runde frisch, letzte 8 Beobachtungen je Spieler

### Changed
- Hand-Sortier-Umschalter besser erkennbar: Der Knopf rechts über der Hand ("77 Wert" / "♠♥ Farbe") war schon immer ein Umschalter zwischen Wert- und Farbsortierung - jetzt trägt er ein ⇅-Symbol, damit man ihm das auch ansieht
- Hinweis zu zwei gewünschten Features, die bereits an Bord sind: Der Bereitschafts-Check vor der nächsten Runde existiert seit v1.20 (der "Nächste Runde"-Knopf wartet auf alle verbundenen Spieler und zeigt "n/m bereit" - solo gegen Bots startet es deshalb sofort), und das Abzeichen "Hand aus!" beschreibt seit v1.37.1 die korrekte Bedeutung (Text angepasst)

### Fixed
- Zen-Meister warf die Pik Dame im Endspiel auch mit vollen 15 Handkarten ab: Der "letzter Ausweg"-Abwurf (Gegner kurz vorm Ausmachen) prüft jetzt zusätzlich die EIGENE Handgröße - der 100-Punkte-Spar-Tausch lohnt nur bei maximal 6 Karten, mit großer Hand bleibt die Dame liegen
- Der bleibende Rand-Schimmer der frisch gezogenen Karte überlebte bis in die Züge der Gegner - er verschwindet jetzt mit dem Ende des eigenen Zugs

## [1.37.1] - 2026-07-04

### Fixed
- Bots legen Kombinationen aus einer Stapelaufnahme jetzt noch im SELBEN Zug: Der Rest des Ablagestapels landet regelbedingt erst nach dem Pflicht-Legen auf der Hand - die Meld-Planung lief aber nur einmal davor, sodass frisch aufgenommene Sätze (drei Asse!) bis zum nächsten eigenen Zug liegen blieben und bei Rundenende Minuspunkte kosteten. Die Planung läuft jetzt in Durchgängen, bis nichts Neues mehr passt (Regressionstest: die drei Asse aus dem Stapel liegen nach dem Zug auf dem Tisch)
- "Hand aus zählt doppelt" verdoppelt jetzt wirklich: Die Erkennung verlangte bisher ein Rundenende im allerersten Zug der GESAMTEN Runde - praktisch unmöglich, die Regel (und das Hand-aus-Abzeichen) griffen daher nie. Korrekte Definition: Der Gewinner hatte vor seinem letzten Zug noch nichts ausgelegt und legt alles in einem Rutsch - unabhängig davon, in welchem Zug der Runde das passiert

## [1.37.0] - 2026-07-04

### Changed
- Zen-Meister gewichtet Karten-Erschöpfung jetzt voll statt nur im Gleichstand: Er zählte schon immer alle offenen Karten aller Spieler (sämtliche Auslagen, Ablagestapel, beobachtete Stapelaufnahmen) - aber die Erkenntnis "vom 9er-Rang liegen 3 von 8 Kopien auf dem Tisch, die vierte Neun kann kaum noch jemand sofort verwerten" war nur ein Nachrang-Kriterium. Jetzt fließt sie als echtes Gewicht in jede Abwurfwahl ein (beobachtete Gegner-Handkarten zählen dreifach, Erschöpfung immer), auch im Endspiel-Abwurf bei Punktgleichheit. Per Test bewiesen: Liegt der 9er-Drilling aus, wirft Zen die vierte Neun statt des teureren Königs; ohne den Drilling weiter den König. Winrate gegen "Schwer" stabil bei 35 %. Hinweis: Gegen "Mittel" schrumpft der Abstand Richtung fair - erwartbar, denn Mittel ist seit v1.36.1 durch den eigenen Damen-Schutz messbar stärker geworden (♠Q-Abwürfe von ~0,5 auf ~0,02 pro Partie)

## [1.36.1] - 2026-07-04

### Changed
- Auch MITTEL-Bots verschenken die Pik Dame nicht mehr: Der alte "Notabwurf ab 8 Handkarten" ist gestrichen - ab Stufe Mittel bleibt die Dame auf der Hand, solange irgendetwas anderes abwerfbar ist. Nur LEICHT wirft sie weiterhin sorglos (Anfänger-freundlich)
- Hand-Leiste klebt jetzt garantiert am unteren Rand und ist noch einen Hauch flacher (Karten 62×90, engere Polster) - mehr Tisch, weniger Rahmen. Die Aa-Größenstufen bleiben unverändert

### Fixed
- Changelog-Anzeige: Ein alter 1.26.1-Eintrag klebte ganz oben in der Datei, alle neueren Versionen rutschten darunter - chronologisch einsortiert, und ein neuer Wächter-Test erzwingt ab jetzt strikt absteigende Versions-Reihenfolge

## [1.36.0] - 2026-07-04

### Changed
- Zen-Meister mit Damen-Disziplin: Der Endspiel-Modus warf ab "Gegner hat 4 Karten" stumpf die teuerste Karte ab - und mit 100 Punkten war das fast immer die Pik Dame, ein Geschenk an den Tisch. Jetzt gibt Zen sie nur noch als allerletzten Ausweg her (Gegner steht mit maximal 2 Karten vorm Ausmachen) UND nur, wenn kein Gegner sie per Regel-Simulation sofort an eine ausliegende Kombination anlegen könnte - reines Rechnen mit offenen Informationen. Gemessen über 330 Selbstspiele: ♠Q-Abwürfe pro Partie von medium-Niveau (~0,5) auf 0,21 gesenkt, Winrate gegen "Schwer" auf 35 % gestiegen (Bestwert, fair wären 25 %)
- Selbstspiel-Werkzeug zählt jetzt ♠Q-Abwürfe pro Schwierigkeitsstufe mit - Damen-Verhalten ist ab sofort messbar statt gefühlt

### Fixed
- Tages-Challenge war nicht wirklich deterministisch: Das Abheben (Lucky Cut) würfelte seinen Schnittpunkt ungeseedet und verwürfelte damit einen Teil des eigentlich identischen Decks - je nach Schnittlage bekamen Spieler leicht unterschiedliche Hände. Der Cut wird jetzt im Challenge-Modus aus dem Runden-Seed abgeleitet: gleiche Abhebe-Zeremonie, garantiert gleiche Karten für alle. Aufgedeckt durch einen "unerklärlich" flackernden Determinismus-Test - der CI-Flake der letzten Releases war in Wahrheit dieser Bug

## [1.35.3] - 2026-07-04

### Changed
- Stapel-Zone (Nachziehen/Ablage) wieder kompakt und ganz nach unten gerückt, direkt über die Hand - der gesamte Freiraum gehört jetzt den Auslagen darüber. Die schwebende Mittigkeit aus v1.35.1 hat sich in der Praxis als Platzfresser erwiesen: ausgelegte Karten sehen schlägt schwebende Stapel

## [1.35.2] - 2026-07-04

### Fixed
- Repo-Hygiene: SQLite-Nebendateien (users.db-shm/-wal des lokalen Konten-Stores) waren versehentlich eingecheckt - aus dem Repo entfernt und samt der Datenbank selbst dauerhaft in die .gitignore aufgenommen. Es handelte sich ausschließlich um lokale Test-Artefakte; die echte Konten-Datenbank liegt unberührt auf dem Server-Volume

## [1.35.1] - 2026-07-04

### Fixed
- Tote Zone in der Tischmitte (Hochformat): Die Stapel (Nachziehen/Ablage) klebten direkt über der Hand, während sich der Auslagen-Bereich den gesamten Freiraum nahm - jetzt teilen sich beide den Platz und die Stapel schweben vertikal mittig im freien Bereich; bei vollen Auslagen weichen sie sauber zurück
- Kartenfächer bei vollen Händen: Die Absenkung der Randkarten wuchs unbegrenzt mit der Handgröße (bei 15 Karten hing der äußerste Joker 14 Pixel versetzt unter der Reihe) - der Fächer-Bogen ist jetzt auf 6 Pixel gedeckelt, alle Karten bleiben in der Linie
- ♠Q-Wasserzeichen auf dunklen Themes (z. B. Herzdame) etwas kräftiger - es war praktisch unsichtbar

## [1.35.0] - 2026-07-04

### Added
- Challenge-Intro statt Kaltstart: Der 🗓️-Button öffnet jetzt zuerst eine Erklärung (gleiches Deck für alle, Bestenlisten-Regeln, 7-Tage-Sichtbarkeit) samt Live-Anzeige, wer heute führt - erst "Los geht's!" startet die Partie. Neuer Mini-Endpoint /challengeboardz liefert dafür die Tages-Top-5

### Changed
- Hauptmenü entrümpelt: Tutorial und Challenge stehen als halbbreite Chips nebeneinander, und die fünf Meta-Buttons (Statistik, Spielregeln, Konto, Sprache, Anzeigegröße) bilden eine kompakte 2-Spalten-Werkzeugzone statt eines Button-Turms - klare Hierarchie: großer Start-Button, Beitreten, leise Werkzeuge
- Zieh-Glow deutlich verlängert (4 statt 1,6 Sekunden) - die frisch gezogene Karte ist jetzt wirklich zu erkennen, bevor der Effekt in den dezenten Rand-Schimmer ausklingt

## [1.34.1] - 2026-07-04

### Changed
- Kompaktere Hand-Leiste im Hochformat: weniger Luft über dem Kartenfächer, unter der Punktezeile bleibt nur noch die Geräte-Schutzzone (Home-Balken), und die Karten sind moderat kleiner (66×95 statt 72×104) - zusammen rund 35 Pixel mehr Platz für den Spieltisch. Die Aa-Größenstufen "Groß" und "Sehr groß" behalten ihre eigenen, unveränderten Kartenmaße

## [1.34.0] - 2026-07-04

### Added
- PWA-Selbst-Aktualisierung: Der Server stempelt seine Version beim Ausliefern in den Client; erkennt eine laufende (PWA-)Instanz beim Start, dass der Server neuer ist als ihr eigener Stempel, lädt sie sich einmalig automatisch neu - mit Schleifenschutz (max. ein Versuch pro 5 Minuten; hilft auch das nicht, erscheint ein klarer Hinweis, die App einmal komplett zu schließen). Zusammen mit der no-cache-Auslieferung aus v1.33.2 bleiben installierte Apps damit dauerhaft ohne Zutun aktuell

## [1.33.2] - 2026-07-04

### Fixed
- "Karten gezogen, plötzlich war der Nächste dran": Zwei Zug-Timer-Lücken geschlossen - der Hausregel-Countdown wurde auch für kurz getrennte Spieler (WLAN-Aussetzer) armiert und konnte VOR der 75-Sekunden-Schonfrist feuern; und ein vor dem Verbindungsabriss gestarteter Timer beendete den Zug trotz laufender Schonfrist. Jetzt gilt: getrennte Plätze gehören ausschließlich der Schonfrist-Logik, und wer nach einem Aussetzer zurückkehrt, bekommt einen frischen vollen Countdown
- Veraltete Browser-Clients nach Server-Updates (Ursache der "internen Codes" bei den Erfolgen und unsichtbar feuernder neuer Features wie dem Zug-Timer): Der Server liefert alle Dateien jetzt mit Cache-Control: no-cache aus - Browser prüfen bei jedem Laden kurz nach (winziges 304 bei unverändert) und haben nach jedem nächtlichen Update sofort den passenden Client. Einmalig hilft Neuladen bzw. Cache leeren, danach nie wieder

## [1.33.1] - 2026-07-04

### Changed
- Runden-/Geber-Anzeige ("R1 · du gibst") sitzt jetzt oben links als zweite Kopfzeile direkt unter dem Home-Button; der Zug-Status ("Du bist am Zug") ist linksbündig statt zentriert - beide teilen sich dieselbe linke Flucht. Unten links bei der Hand bleiben Fortschrittsbalken und Punktestand

## [1.33.0] - 2026-07-04

### Added
- 🗓️ Tages-Challenge: Ein Tipp auf dem Startbildschirm, und du sitzt sofort am Tisch - gegen drei mittlere Bots, mit einem Deck, das per UTC-Datums-Seed für ALLE Spieler weltweit identisch gemischt ist (jede Runde deterministisch, aber verschieden). Am Partieende landet dein bestes Tagesergebnis in der Tages-Bestenliste (Top 10 direkt im Ergebnis-Overlay, eigener Platz hervorgehoben); mehrere Versuche erlaubt, nur der beste zählt. Einträge verfallen automatisch nach 7 Tagen - Datenschutzerklärung entsprechend ergänzt (Spitzname empfohlen)

## [1.32.0] - 2026-07-04

### Added
- Persönliche Rekorde im Profil: Ein Tipp auf die eigene Zeile in der Hauptmenü-Statistik klappt die Details auf - beste Einzelrunde, ♠Q-Bilanz (ausgelegt/erwischt), ausgelegte Joker und "Hand aus"-Siege. Die beste Partie steht als eigene Spalte in der Tabelle. Alle Werte werden ab jetzt bei jedem Spielende automatisch fortgeschrieben
- Fünf neue Abzeichen: 👯 Doppeldame (beide ♠Q in EINER Runde), 💥 Monsterrunde (300+ Punkte in einer Runde), ⚔️ Zen-Bezwinger (Partie mit einem Zen-Meister am Tisch gewonnen), 🏃 Marathon (10 Partien), 🎯 Damenjägerin (10 ♠Q insgesamt ausgelegt) - insgesamt jetzt 13 sammelbare Erfolge

## [1.31.0] - 2026-07-04

### Added
- ⏱ Zug-Timer als Hausregel (Aus / 30 / 60 / 90 Sekunden): Läuft die Zeit eines menschlichen Spielers ab, spielt die Bot-Logik genau diesen einen Zug transparent zu Ende ("⏰ Zeit abgelaufen - der Zug von Anna wird automatisch zu Ende gespielt.") - der Tisch wartet nie wieder auf Tagträumer. Der Countdown tickt rein clientseitig gegen die Server-Deadline (null zusätzlicher Server-Verkehr), färbt sich ab 10 Sekunden rot, überlebt Server-Neustarts und lässt Bots unberührt

## [1.30.0] - 2026-07-04

### Changed
- Pik Dame ohne Dauer-Leuchten: Der permanente Ring auf der ♠Q in der Hand ist entfernt - Glow gibt es nur noch kurz beim Ziehen/Aufnehmen einer Karte
- Header aufgeräumt (UI/UX-Überarbeitung): 🏠 ganz links (Navigation), Zug-Status mittig, 😀 und ⚙️ rechts (Aktionen); die Zahnrad-Gruppe klappt nach links aus und enthält jetzt auch die Versionsanzeige. Runde und eigene Punkte wohnen unten links bei der Hand - direkt unter dem Fortschrittsbalken, wo der Blick ohnehin ist

### Fixed
- Datenschutzerklärung zur IP-Adresse entsprach nicht der Realität: Der Reverse-Proxy führt für die Angriffsabwehr (CrowdSec) sehr wohl Zugriffs-Protokolle. Der Text beschreibt das jetzt ehrlich (Art. 6 Abs. 1 lit. f, lokal, keine Weitergabe) - und die Technik wurde dem Versprechen angepasst: Log-Aufbewahrung hart auf 48 Stunden begrenzt (danach automatisch überschrieben); fürs Debugging temporär erhöhbar, dokumentiert in OPERATIONS.md. Der App-Server selbst protokolliert keine IP-Adressen

### Security
- Impressum mit echten Anbieterdaten - und Harvester-Schutz: Kontaktblock wird clientseitig zusammengesetzt (für Menschen sofort lesbar, im Quelltext steht die E-Mail-Adresse nirgends im Klartext; noscript-Fallback mit Entities), die Seite trägt noindex/nofollow und steht in der robots.txt - erreichbar bleibt sie selbstverständlich mit einem Tipp

## [1.29.0] - 2026-07-04

### Changed
- Bot-Stapelaufnahme denkt jetzt in Nutzen statt in Kartenzahl: Der pauschale "nie über ~20 Handkarten"-Deckel ist ersetzt durch eine Verwertbarkeits-Prüfung - vor einer großen Aufnahme (Stapel > 4) plant der Bot einmal voraus, wie viele der Karten er sofort auslegen/anlegen könnte. Ist der Stapel überwiegend totes Gewicht, lässt er ihn liegen; kann er ihn nutzen, greift er zu - 10 Handkarten plus 10 verwertbare Stapelkarten sind ein Power-Move, kein Problem. Kosten: ein seltener Planungs-Durchlauf, keine spürbare Last

### Fixed
- Bot-Schwierigkeits-Badge bei 3 Bots im Hochformat wieder sichtbar und antippbar: Es steckte im Namens-Element und wurde beim Kürzen langer Namen auf schmalen Chips einfach mit abgeschnitten - jetzt sitzt es als eigenes Element fest in der Chip-Ecke, unabhängig von Namenslänge und Chip-Breite

## [1.28.0] - 2026-07-04

### Changed
- Zen-Meister bekommt ein faires Gedächtnis: Er merkt sich jetzt genau die Karten, die der GANZE Tisch gesehen hat - wer den Ablagestapel aufnimmt, dessen aufgenommene Karten bleiben "im Hinterkopf", bis sie sichtbar wieder aus der Hand verschwinden (Abwurf, Auslage, Anlage, Joker-Tausch). Verdeckt gezogene Karten werden konstruktionsbedingt NIE erfasst - das Gedächtnis wird ausschließlich aus öffentlich beobachtbaren Ereignissen gebaut, nicht aus den echten Händen (per Fairness-Test abgesichert). Der Zen nutzt es doppelt: präzisere Kartenzählung (aufgenommene Karten sind für ihn nicht mehr ziehbar) und sichereres Abwerfen (wer sichtbar zwei Zehnen geschluckt hat, bekommt keine dritte serviert). In Bot-Selbstspielen kaum messbar - Bots horten dank Hand-Deckel selten Stapel; der Vorteil zielt auf menschliche Vielnehmer

## [1.27.0] - 2026-07-04

### Added
- Mehrfach-Anlegen: Mehrere passende Handkarten (z. B. zwei Zehnen an den Zehner-Drilling) lassen sich gemeinsam auswählen und mit EINEM Tipp an die eigene Auslage anlegen. Der Server prüft alles-oder-nichts und findet die richtige Reihenfolge selbst (Bube vor Dame an 8-9-10); die grüne Zielmarkierung erscheint nur, wenn wirklich alle gewählten Karten gemeinsam passen. Joker weiterhin einzeln (ihr Platz will gewählt sein)
- ♠Q-Wasserzeichen dezent im Spieltisch-Hintergrund - man erkennt sofort, dass man am Tisch sitzt
- 12 neue Rundenstart-Sprüche (DE+EN)
- Bot-Selbstspiel-Messwerkzeug `scripts/sim-bots.js`: Winraten pro Schwierigkeitsstufe, damit Bot-Tuning datengetrieben bleibt

### Changed
- Eigener Fortschrittsbalken sitzt jetzt direkt unter der Hand (breiter und besser sichtbar) statt im Kopfmenü
- Zen-Meister nachgeschärft und erstmals VERMESSEN: Endspiel-Modus greift einen Zug früher, wirft dabei aber keine Karten mehr aus fast fertigen Kombinationen (das tat er vorher!), und unter gleichwertigen Abwurf-Kandidaten wählt die Kartenzählung die nachweislich "toteste" Karte. Selbstspiel über hunderte Partien: Zen gewinnt ~30-33 % der 4er-Runden (fair wären 25 %) und ist damit messbar der stärkste Bot; mehr Dominanz begrenzt der Glücksanteil des Kartenspiels

### Security
- Sitzplatz-Schutz: Die (notwendigerweise öffentliche) Spieler-ID reicht nicht mehr, um einen Platz zu übernehmen - der Reconnect verlangt ein geheimes, kryptographisch zufälliges Platz-Token, das nur der eigene Browser kennt und das Server-Neustarts übersteht. Vorher konnte jeder Mitspieler mit einer abgelesenen ID in einem zweiten Tab fremde Handkarten einsehen
- Nachrichten-Drossel pro Verbindung (~25/s, harte Trennung bei Flut) ergänzt die bestehenden Schutzmaßnahmen (Join-Bruteforce-Sperre pro IP, 16-KB-Nachrichtenlimit, Namens-Bereinigung, Emote-Whitelist)
- Neues Kapitel "Security model" in docs/OPERATIONS.md dokumentiert das Bedrohungsmodell: Server ist autoritativ, fremde Hände/Nachziehstapel werden nie übertragen, alle Prüfungen sind O(1) und kosten keine spürbare Performance

## [1.26.1] - 2026-07-03

### Changed
- Zieh-Markierung final vereinfacht: Punkt/Balken komplett entfernt - der Glow-Effekt allein markiert die frisch gezogene Karte (heller Aufleucht-Moment, der in einen dezenten Rand-Schimmer ausklingt, bis die Karte gespielt wird)

## [1.26.0] - 2026-07-03

### Added
- 💡 Spiel-Tipps abschaltbar: Der wiederkehrende Bedien-Tipp ("Tipp: 3+ Karten auswählen...") lässt sich hinterm Zahnrad dauerhaft ausblenden (💡 → 💤) - die Einstellung wird auf dem Gerät gespeichert und gilt über Sitzungen hinweg. Pflicht-Hinweise (z. B. der Anlege-Zwang nach einer Stapelaufnahme) bleiben bewusst immer sichtbar; die Datenschutzerklärung nennt die Hinweis-Einstellung jetzt mit

## [1.25.0] - 2026-07-03

### Added
- Fortschrittsbalken zum 1000-Punkte-Ziel: jeder Gegner-Chip und die eigene Punkteanzeige tragen einen kleinen Farbverlaufs-Balken (grün → gelb → orange) - der Spielstand ist auf einen Blick erfassbar
- Delta-Spalte in der Rundenende-Tabelle: die Punkte der Runde erscheinen pro Spieler als "+85 ▲" (grün) bzw. "-40 ▼" (rot)

### Fixed
- Klick auf die Version zeigt jetzt auch im Online-Betrieb den Changelog: Die CHANGELOG.md fehlte im Docker-Image (.dockerignore blockte *.md, der Server fiel still auf einen Einzeiler zurück) - sie wird nun explizit mitgeliefert
- Lesbarkeit aller Overlays generell repariert: Die gedämpfte Textfarbe ist für den dunklen Spieltisch abgestimmt und war auf den hellen Overlay-Karten kaum lesbar (Spielregeln "Ziel & Karten", Hauptmenü-Statistik u. a.) - sie wird jetzt zentral pro Overlay-Karte dunkel überschrieben, ein Fix für alle Stellen

## [1.24.0] - 2026-07-03

### Added
- ↩️ Weiterspielen-Button auf dem Startbildschirm: Der zuletzt besuchte Tisch wird gemerkt und ist mit einem Tipp wieder betretbar (perfektes Gegenstück zum Home-Button); existiert der Tisch nicht mehr, verschwindet das Angebot automatisch

### Changed
- Hauptmenü-Untertitel erneuert: "Das Familien-Rommé - online mit Freunden & Bots" statt des veralteten Hotspot-Slogans
- Datenschutzerklärung an die Benutzerkonten angepasst: neuer Abschnitt zu optionalen Konten (E-Mail nur zur Bestätigung, Passwörter ausschließlich als scrypt-Hash, 90-Tage-Sitzungs-Token, Serverstandort), Mailgun EU als Auftragsverarbeiter für Bestätigungs-Mails benannt, Speicherdauer inkl. 48h-Verfall unbestätigter Registrierungen ergänzt; der Grundsatz-Abschnitt behauptet nicht länger "keine Konten, keine E-Mail-Adressen"

### Fixed
- Die grüne Markierung am Rundenende zeigt jetzt den Spieler, der ausgemacht hat: Der Gewinner trägt den grünen Ring am Chip und ist in der Ergebnis-Tabelle grün hinterlegt (mit 🏆); der Zug-Ring erlischt mit Rundenende, statt verwirrend stehenzubleiben

## [1.23.0] - 2026-07-03

### Added
- 🏠 Home-Button im Spiel: führt (mit Bestätigung) zurück zum Startbildschirm; der Platz bleibt reserviert und ist mit dem Spiel-Code jederzeit wieder einnehmbar
- ⚙️ Aufgeräumter Header: Textgröße, Sound, Vollbild und Historie sind standardmäßig hinter einem Zahnrad verstaut - ein Tipp klappt sie aus (Fishdom-Stil); Emote-Button bleibt direkt erreichbar

### Fixed
- Kurzes Minimieren der App beendet nicht mehr die eigene Runde: Beim Verbindungsverlust übernimmt der Bot erst nach einer Schonfrist von 75 Sekunden (vorher sofort - ein Relikt aus dem Hotspot-Modus). Rückkehr in der Frist bricht die Übernahme ab, der Tisch sieht eine transparente Log-Meldung, und nach einem Server-Neustart werden laufende Fristen neu aufgezogen

### Changed
- Bots (ab Mittel) füttern die Damen-Jäger nicht mehr: Solange noch eine Pik Dame auftauchen kann, werfen sie weder Damen (beliebiger Farbe - sie könnten einem Gegner den Satz für die +100-Auslage vervollständigen) noch Pik König/Bube (die Folgen-Nachbarn der Pik Dame) ab, sofern Alternativen existieren
- Primärer Betriebsmodus ist ab jetzt der gehostete Docker-Stack; der Hotspot-Modus bleibt funktionsfähig, wird aber nicht mehr aktiv optimiert (in CLAUDE.md verankert)

## [1.22.0] - 2026-07-03

### Added
- Bot-Schwierigkeit pro Bot einstellbar: Jeder Bot trägt sein Stufen-Badge sichtbar am Gegner-Chip (🌱 Leicht, 🙂 Mittel, 🔥 Schwer, 🧘 Zen-Meister). Ein Tipp aufs Badge öffnet die Auswahl - mitten im Spiel änderbar, mit transparenter Log-Meldung ("Anna stellt Uwe auf Schwer."). Die Lobby-Einstellung bleibt als Standard für neu erzeugte Bots; der Chip-Tipp selbst behält seine Auslagen-Filter-Funktion

## [1.21.0] - 2026-07-03

### Added
- 🎓 Tutorial-Modus für neue Spieler: Der Button auf dem Startbildschirm startet ein normales Spiel gegen leichte Bots, in dem kontextuelle Hinweise jede Regel genau dann erklären, wenn sie zum ersten Mal relevant wird - Ziehen (inkl. der Zwei-Phasen-Ablagestapel-Regel), Auslegen und Anlegen, Pik Dame, Joker, die Nur-per-Abwurf-Ausmachen-Regel, Rundenwertung. Jeder Hinweis erscheint einmal ("Verstanden ✓"), ist jederzeit abschaltbar, und nach dem letzten Hinweis verabschiedet sich das Tutorial von selbst. Läuft komplett clientseitig und damit auch offline in der CodeApp

## [1.20.0] - 2026-07-03

### Added
- Rundenende-Bereitschafts-Check: Die nächste Runde startet erst, wenn JEDER verbundene menschliche Spieler auf "Weiter" getippt hat - niemand wird mehr an der Rundenstatistik vorbeigehetzt. Der Button zeigt den Stand ("Nächste Runde (1/3 bereit)" bzw. "Warte auf Anna, Ben..."); Bots und getrennte Spieler blockieren nie, ein Verbindungsabbruch während des Wartens gibt den Tisch sofort frei
- Emotes am Rundenende: Reaktions-Buttons direkt im Ergebnis-Overlay, eingehende Emotes erscheinen dort als Namens-Chips (die Bot-Jubel- und Frust-Emotes waren bisher unsichtbar hinter dem Overlay)
- Neues ⏳-Emote ("Tick tack...") für die sanfte Erinnerung an Grübler
- 14 neue Rundenstart-Sprüche (DE+EN)
- Spielende: Umschaltbare Gesamtübersicht, wie viele Pik Damen und Joker jeder über die ganze Partie ausgelegt hat

### Fixed
- Partie-Rückblick funktioniert jetzt: Er öffnete sich unsichtbar HINTER dem Ergebnis-Overlay (Overlays stapeln in DOM-Reihenfolge). Beim Öffnen weicht das Ergebnis-Overlay, beim Schließen kommt es zurück
- Statistik-Texte im Ergebnis-Overlay sind wieder lesbar: Chart-Beschriftungen und Legende nutzten die hellen Spieltisch-Farben auf der weißen Overlay-Karte
- Markierung der frisch gezogenen/aufgenommenen Karte sitzt jetzt oben LINKS und ist größer - rechts wurde der Punkt im Kartenfächer von der Nachbarkarte verdeckt

### Changed
- Bots blähen ihre Hand nicht mehr auf: Aufnahmen, die zu 20+ Handkarten führen würden, werden übersprungen (beobachtet: ein 23-Karten-Bot, der nichts mehr loswurde)
- Bots wünschen sich keine Pik Dame mehr (Bluff-Emote), wenn bereits beide auf dem Tisch ausgelegt sind

## [1.19.4] - 2026-07-03

### Added
- Update-Skript scripts/server-update.sh als Gegenstück zum Bootstrap: Ein Befehl holt die aktuellen Stack-Dateien von main (compose, Caddyfile, Skripte - .env und secrets/ bleiben unangetastet), korrigiert die Secret-Dateirechte, pullt Images, baut den Custom-Caddy neu und rollt aus; im Betriebshandbuch als Standard-Update-Weg dokumentiert

### Fixed
- Falscher Volume-chown-Befehl im Troubleshooting korrigiert: Wegen cap_drop ALL fehlt selbst root im Container CAP_CHOWN - der einmalige Daten-Volume-chown beim UID-Upgrade braucht exec --privileged

## [1.19.3] - 2026-07-03

### Fixed
- EACCES beim Lesen der Secret-Dateien behoben: Compose-File-Secrets sind Bind-Mounts und behalten die Host-Dateirechte - die als root/600 angelegten Dateien waren für den Non-Root-App-User unlesbar. Der App-User hat jetzt eine feste UID (10001), das Bootstrap-Skript setzt chown 10001 + chmod 400, und das Betriebshandbuch enthält den Troubleshooting-Eintrag inklusive einmaligem Daten-Volume-chown beim Upgrade von älteren Images (App-UID war dort 100)

## [1.19.2] - 2026-07-03

### Fixed
- Watchtower auf den gepflegten Fork nickfedor/watchtower umgestellt: Das originale containrrr-Image ist seit über zwei Jahren unmaintained und crasht auf Docker Engine 29+ in einer Restart-Schleife ("client version 1.25 is too old, minimum supported API version is 1.44"); der Fork ist ein Drop-in-Replacement ohne Konfig-Änderungen

## [1.19.1] - 2026-07-03

### Added
- Troubleshooting-Abschnitt im Betriebshandbuch für den klassischen CrowdSec-Stolperstein: Bouncer erhält 403 an /v1/decisions/stream (Key fehlt/passt nicht; Caddy muss nach .env-Änderung per up -d --force-recreate neu erstellt werden - restart liest die .env nicht neu)

## [1.19.0] - 2026-07-03

### Added
- Server-Bootstrap-Skript (scripts/server-bootstrap.sh): ein Befehl richtet einen frischen Ubuntu/Debian-Host ein - Systemupdates, unattended-upgrades mit nächtlichem Auto-Reboot (04:30), fail2ban für SSH, UFW (22/80/443), Docker aus dem offiziellen Repo und die Prod-Stack-Dateien unter /opt/pikdame
- Caddy als Custom-Build mit einkompiliertem CrowdSec-Bouncer (docker/caddy/Dockerfile via xcaddy) plus crowdsec-Dienst, der Caddys JSON-Access-Log auswertet und Angreifer-IPs bannt; Bootstrap per cscli bouncers add dokumentiert
- SMTP-Ausgang trotz internetlosem App-Netz: dedizierter smtp-egress-Proxy (socat), der ausschließlich smtp.eu.mailgun.org:587 erreicht; die App spricht ihn über das interne pikdame_smtp-Netz an, TLS wird gegen den echten Mailgun-Hostnamen geprüft (neu: PIKDAME_SMTP_TLS_SERVERNAME)
- Auto-Updates des Stacks per Watchtower (täglich 04:00, label-basiert nur App-Image und Postgres-Minor-Updates; Alternativen wie Portainer in docs/OPERATIONS.md eingeordnet)
- Betriebshandbuch erweitert: Server-Bootstrap, DNS-Anleitung (A-Record auf die Server-IP), CrowdSec, SMTP-Egress, Auto-Updates und eine Best-Practice-Checkliste (Offsite-Backups per Cron, Uptime-Monitoring, SSH-Keys, SPF/DKIM, Image-Pinning)

### Changed
- PostgreSQL 18 in allen Compose-Dateien und der CI; Volume-Mountpoint gemäß neuem 18er-Image auf /var/lib/postgresql umgestellt (PGDATA liegt dort versioniert - erleichtert künftige pg_upgrade)
- Landing-Page verlinkt die echte Spiel-Domain play.pikdame.online

## [1.18.0] - 2026-07-03

### Added
- Produktions-Stack docker/docker-compose.prod.yml: Caddy als Reverse-Proxy mit automatischem TLS/ACME (Domain und ACME-E-Mail per Variable), gehärtetes Caddyfile (admin off, HSTS, nosniff, X-Frame-Options DENY, Referrer-/Permissions-Policy, Server-Header entfernt, JSON-Access-Logs, X-Forwarded-For für die IP-Rate-Limits der App)
- Least-Privilege-Netze: caddy_egress (Internet: ACME, später CrowdSec), caddy_pikdame (internal, nur Proxy-Pfad), pikdame (internal, nur App↔Postgres) - App und Datenbank haben keinerlei Internet-Route (dokumentierter Hinweis: das blockiert auch ausgehendes SMTP)
- Compose-File-Secrets für echte Geheimnisse: DB- und SMTP-Passwort liegen als Dateien unter docker/secrets/ und erscheinen nie in Environment oder docker inspect; die App unterstützt dafür generisch *_FILE-Varianten (PIKDAME_DATABASE_PASSWORD_FILE, PIKDAME_SMTP_PASS_FILE), das Passwort wird in die ansonsten geheimnislose Datenbank-URL injiziert
- CI validiert zusätzlich die Prod-Compose (Caddy + Secrets + Netze) bei jedem PR

### Changed
- Alles Docker-Spezifische in den Unterordner docker/ verschoben (Dockerfile, alle drei Compose-Dateien, Caddyfile, .env.example, secrets/); CI, Release-Workflow, Backup-/Restore-Skripte und Doku auf die neuen Pfade umgestellt
- Secrets-Leitlinie in docs/OPERATIONS.md: File-Secrets für Geheimnisse, .env nur für unkritische Konfiguration, Swarm-Secrets erst mit Swarm relevant

## [1.17.0] - 2026-07-03

### Added
- Konten-Datenbank auf PostgreSQL umgestellt (Docker/K8s-Stack): Beide Compose-Dateien bringen einen gehärteten postgres:16-alpine-Service mit (Healthcheck, eigenes Volume, nicht am Host exponiert), die App wartet per depends_on auf die gesunde Datenbank. Design-Begründung: Eine geteilte, netzwerkfähige DB ist die Voraussetzung, um jemals mehr als eine Instanz zu fahren - lokales SQLite auf einem Volume schließt das strukturell aus. Redis wäre als Account-Speicher die falsche Kategorie (Cache, kein System of Record), MariaDB gleichwertig - Postgres ist der robustere Standard
- Neues Backend game/PgAccountStore.js mit identischer API (parametrisierte Queries, case-insensitive Unique-Indizes, scrypt wie bisher); Auto-Auswahl über PIKDAME_DATABASE_URL, ohne die URL bleibt SQLite der Zero-Config-Fallback - die iOS CodeApp ist unberührt (pg ist pure JS und wird lazy geladen)
- Ausfall-Resilienz: Ist Postgres vorübergehend weg, antwortet die Konto-API mit klarer Meldung und erholt sich automatisch; der Namensschutz fällt dabei sicher zu (fail closed)
- CI testet den Postgres-Store gegen einen echten Service-Container; Helm-Chart mit database.url bzw. database.existingSecret; Backup-Skript zieht zusätzlich einen pg_dump

## [1.16.1] - 2026-07-03

### Changed
- SECURITY.md vollständig auf Englisch übersetzt; dabei aktualisiert: Kubernetes-Manifeste und Helm-Chart-Defaults spiegeln die Härtung, npm-Entfernung und OCI-Labels ergänzt

## [1.16.0] - 2026-07-03

### Added
- 🎬 Partie-Rückblick: Nach Spielende lässt sich die Partie Runde für Runde durchblättern - pro Runde Geber, Sieger (oder Unentschieden), Hand-aus-Markierung und eine Tabelle mit Rundenpunkten, Ausgelegt/Hand-Aufschlüsselung, ausgelegten Pik Damen und laufendem Gesamtstand
- 🔔 "Du bist dran"-Hinweis bei Hintergrund-Tab: Der Browser-Titel zeigt es an, und beim Zurückkehren gibt es einen kurzen Toast samt Vibration, falls man (noch) am Zug ist

### Changed
- Bot-Endspiel-Schutz erweitert: Bots meiden den Ablagestapel mit versteckter Pik Dame jetzt auch dann, wenn ein GEGNER nur noch 3 oder weniger Karten hat - die Runde endet dann meist, bevor man die Pik Dame wieder loswird

## [1.15.0] - 2026-07-03

### Changed
- Bots (ab medium) schlucken im Endspiel nicht mehr den Ablagestapel, wenn weiter hinten eine Pik Dame lauert: Mit 4 oder weniger Handkarten ziehen sie stattdessen verdeckt - eine fast gewonnene Runde wird nicht gegen ein 100-Minuspunkte-Risiko getauscht. Liegt die Pik Dame OBEN (sofort auslegbar, +100), bleibt die Aufnahme attraktiv
- Ausgeschiedene Joker werden nicht mehr als eigene Leiste über dem Spielfeld angezeigt (kein Mehrwert - der Tausch steht im Log, die Regel bleibt unverändert: getauschte Joker sind dauerhaft aus dem Spiel)

### Fixed
- Patt-Wächter gegen extrem seltene Endlos-Runden: Kreisen die Karten per Nachmischen ewig, weil niemand mehr auslegen kann, endet die Runde nach 160 auslage-losen Zügen unentschieden (gewertet wie das bestehende Leerstapel-Patt). Im 60-Spiele-Stresstest griff er genau einmal - vorher lief diese Runde endlos

## [1.14.2] - 2026-07-03

### Changed
- README.md und docs/OPERATIONS.md vollständig auf Englisch übersetzt (Struktur und Inhalt von 1.14.1 unverändert); Sprachregel in CLAUDE.md erweitert - übrige Doku-Dateien folgen bei der nächsten Berührung

## [1.14.1] - 2026-07-03

### Changed
- README komplett neu strukturiert: die zwei Betriebsarten (offline per iPhone-Hotspot, gehostet per Docker/Kubernetes) als Leitstruktur mit Vergleichstabelle, Schnellstart je Betriebsart, kompakte Regel- und Feature-Abschnitte, Verweis-Hub auf Betriebshandbuch/SECURITY/k8s/Helm statt Duplikation

### Fixed
- Veraltete README-Aussagen korrigiert: "ein Tisch pro Server" (Multi-Session existiert längst), "keine echten Accounts" (Benutzerkonten seit 1.8.0), "Docker ungetestet" (CI baut, scannt und startet das Image bei jedem PR), CI-Node-Versionen (24 statt 18/20/22), Rundenstatistik zählt AUSGELEGTE ♠Q/🃏

## [1.14.0] - 2026-07-03

### Added
- Helm Chart (helm/pikdame) als empfohlener Kubernetes-Weg: parametrisiert über values.yaml (Host, TLS, Image-Tag, Storage, Secret-Name, Limits), gehärtete Security-Defaults, Recreate-Strategie und Einzel-Replika fest verdrahtet in der Dokumentation
- Chart wird bei jedem Release automatisch als OCI-Artefakt auf GHCR veröffentlicht (oci://ghcr.io/floriandeutsch89/charts/pikdame, Chart-Version = App-Version) - Installation, Upgrade und Rollback als Helm-Einzeiler ohne Repo-Checkout
- CI-Job helm-validate: helm lint plus Template-Rendering in drei Varianten (Defaults, TLS, existingClaim/Secret) bei jedem PR

## [1.13.0] - 2026-07-03

### Added
- Betriebshandbuch docs/OPERATIONS.md: Start, Update, Rollback (versionierte GHCR-Tags), Backup/Restore, Monitoring-Endpunkte
- Backup-/Restore-Skripte (scripts/): konsistente Volume-Sicherung mit kurzem Container-Stopp (SQLite-WAL-Checkpoint + Store-Flush garantiert)
- Kubernetes-Manifeste (k8s/): Deployment (bewusst eine Replika mit Recreate-Strategie - Sessions leben im RAM, SQLite auf dem PVC), Service, Ingress mit WebSocket-Timeouts, PVC; Pod spiegelt die komplette OWASP-Härtung (non-root, readOnlyRootFilesystem, drop ALL, Seccomp); Anleitung inkl. Secrets und Backup in k8s/README.md
- .env.example als Vorlage für Produktions-Secrets (SMTP, Basis-URL); .env ist git-ignoriert, Compose-Dateien verweisen per env_file-Block darauf

### Changed
- Dockerfile auf Multi-Stage umgestellt (deps-Stage, minimales Laufzeit-Image) mit OCI-Labels; der Release-Workflow ergänzt Version und Commit als Labels am GHCR-Image
- stop_grace_period 30s in beiden Compose-Dateien - der Graceful Shutdown (Session-Snapshot + Store-Flush) bekommt garantiert genug Zeit
- .dockerignore auf den minimalen Build-Kontext reduziert (nur server.js, game/, public/, Manifeste)

## [1.12.0] - 2026-07-03

### Changed
- Node 24 statt 22: Docker-Image (node:24-alpine), CI und Konsistenz-Prüfung laufen auf der aktuellen LTS-Linie
- Englisch als verbindliche Code-Sprache: beide GitHub-Workflows, Dockerfile und beide Compose-Dateien vollständig auf englische Kommentare und Step-Namen umgestellt; Sprachregel in CLAUDE.md verankert (Code/Workflows/Infra englisch, nutzersichtbare Texte bleiben deutsch über das i18n-System, Bestandskommentare wandern per Boy-Scout-Regel bei jeder Berührung)

## [1.11.0] - 2026-07-03

### Added
- OWASP-Docker-Härtung in beiden Compose-Dateien: alle Capabilities entzogen (cap_drop ALL), Read-only-Dateisystem (beschreibbar nur data/-Volume und ein noexec-tmpfs für /tmp), explizites AppArmor-Standardprofil, Prozess-Obergrenze gegen Fork-Bomben (pids_limit 256), Datei-Deskriptor-Limits
- CI-Job docker-security: Dockerfile-Lint (hadolint) und Trivy-Schwachstellenscan des Images (Fehler ab HIGH bei fixbaren CVEs)
- CI-Job docker-smoke: fährt die voll gehärtete Compose-Konfiguration real hoch (Ubuntu-Runner mit aktivem AppArmor), wartet auf healthy, prüft /healthz und /statusz und verifiziert die effektive Härtung per docker inspect
- SECURITY.md: Abbildung aller OWASP-Regeln auf ihre Umsetzung, Host-Pflichten (Rootless Mode, Docker-Updates, Daemon-Socket) und Hinweis für SELinux-Hosts

## [1.10.0] - 2026-07-03

### Added
- Automatische Releases: Bei jedem Push auf main erzeugt ein Workflow Git-Tag und GitHub-Release, sobald die Version in package.json neu ist - die Release-Notes werden aus dem passenden CHANGELOG-Abschnitt ausgelesen
- Docker-Image auf GHCR: ghcr.io/floriandeutsch89/pikdame-local (latest + vX.Y.Z, amd64 und arm64 - läuft damit auch auf Raspberry Pi und Apple Silicon)
- docker-compose.ghcr.yml: Beispiel-Compose mit dem fertigen GHCR-Image (kein lokaler Build nötig), inkl. aller Best-Practice-Blöcke

## [1.9.0] - 2026-07-02

### Fixed
- Rundenstatistik zeigte für Pik Dame (♠Q) und Joker (🃏) immer 0: Die Spalten zählten die Karten AUF DER HAND (am Rundenende fast immer leer) statt der AUSGELEGTEN - jetzt zählen sie, wer wie viele Pik Damen und Joker ausgelegt hat

### Added
- Bots heißen jetzt Uwe, Inge, Maria, Heinz & Co. (16 Namen, zufällig ohne Duplikate) statt "Bot 1/2/3" - das 🤖-Symbol kennzeichnet sie weiterhin
- CLAUDE.md: Projekt-Kontext (Constraints, Architektur, Workflow) für KI-gestützte Weiterentwicklung
- CI: eigener dependency-check-Job (npm outdated + npm audit) und Konsistenz-Prüfung Dockerfile-Node == CI-Node

### Changed
- Gegner-Chips bleiben im Hochformat auch bei 3 Bots auf EINER Zeile (Chips teilen sich die Breite, kompakte Einheiten "Kt/Pkt", Volltext im Tooltip)
- docker-compose nach Best Practices: Ressourcen-Limits (1 CPU / 512M - trägt die 200-Session-Obergrenze mit Reserve), Log-Rotation (10m×3), no-new-privileges, deprecated version-Key entfernt
- SQLite im WAL-Modus mit busy_timeout (empfohlene Server-Betriebsart)
- CI testet nur noch auf Node 22 (identisch mit dem Docker-Image; Konto-Tests laufen damit immer echt)
- Dockerfile-Kommentare auf Englisch
- CHANGELOG nutzt die klassischen Keep-a-Changelog-Kategorien Added/Changed/Fixed (rückwirkend umgestellt)

## [1.8.2] - 2026-07-02

### Fixed
- Client: Eine kaputte/unerwartete Server-Nachricht (oder ein Render-Fehler) konnte den Verarbeitungsdurchlauf ungefangen abbrechen - jetzt wird geloggt und der nächste Spielzustand heilt die Anzeige
- Client: Alle 23 localStorage-Zugriffe abgesichert - im Safari-Privatmodus oder bei vollem Speicher läuft die App ohne Persistenz weiter, statt beim Start zu sterben
- Server: Unerwartete Fehler in der Konto-API antworten jetzt sauber mit 500, statt die HTTP-Antwort offen hängen zu lassen
- Server: Die Zähler-Tabelle des Konto-API-Rate-Limits wird periodisch geleert (wuchs sonst im Dauerbetrieb mit jeder IP unbegrenzt)
- Server: SQLite-Datenbank wird beim Herunterfahren sauber geschlossen

### Added
- 4 dauerhafte Vertrags-Tests: jede el()-ID existiert im HTML, keine ungeschützten localStorage-Zugriffe, alle Übersetzungs-Einträge haben ein HTML-Gegenstück, alle Server-Muster sind gültige Regexe - fängt ganze Fehlerklassen künftig in der CI

## [1.8.1] - 2026-07-02

### Fixed
- Absturz "_emoteTimers.add is not a function" nach einem Server-Neustart (z.B. im Hotspot-Betrieb): Die Bot-Emote-Timer landeten im Session-Snapshot und wurden beim Wiederherstellen zu einem kaputten Objekt. Transiente Felder werden jetzt vom Snapshot ausgeschlossen und beim Restore frisch initialisiert - auch bereits gespeicherte alte Snapshots werden repariert

## [1.8.0] - 2026-07-02

### Added
- Benutzerkonten (nur im Docker-Betrieb): Registrierung mit Benutzername/E-Mail/Passwort, Bestätigungs-Mail mit 48h-Link, Login mit 90-Tage-Sitzung. Der Spielername ist nach dem Login fest der Kontoname - Statistik, Erfolge und Siegesserien bleiben so dauerhaft erhalten, und registrierte Namen sind vor Fremdnutzung geschützt (Beitritt nur mit Login)
- Speicherung in SQLite über Nodes eingebautes node:sqlite (data/users.db im Docker-Volume, keine neue Abhängigkeit); Passwörter mit scrypt + Salt, zeitkonstante Vergleiche
- Mailversand ohne Abhängigkeiten: eigener SMTP-Client (STARTTLS/SSL, AUTH LOGIN) - Mailserver wird später per Umgebungsvariablen eingetragen (PIKDAME_SMTP_*), bis dahin landet der Bestätigungslink im Server-Log
- In der iOS CodeApp / im Hotspot-Betrieb (Node < 22 oder PIKDAME_ACCOUNTS=0) bleibt alles wie bisher: die Konto-Oberfläche wird komplett ausgeblendet

### Changed
- Docker-Image auf Node 22 (für das eingebaute SQLite)

## [1.7.1] - 2026-07-02

### Changed
- Landing-README: Caddy-Beispiel ergänzt (automatisches HTTPS + WebSocket-Upgrade ohne Zusatzkonfiguration)

## [1.7.0] - 2026-07-02

### Added
- Landing Page für pikdame.online (`landing/index.html`): eigenständige statische Auswahlseite zwischen Kartenspiel und Schreibblock im Studio-Design, inkl. Hosting-Anleitung (`landing/README.md`, Subdomain-Empfehlung mit nginx-Beispiel)

## [1.6.1] - 2026-07-02

### Changed
- Rundenstart-Sprüche stehen jetzt garantiert volle 5 Sekunden: prioritäre Toasts (Spruch, Endspurt-Warnung, Fehlermeldungen) werden nicht mehr von Aktions-Meldungen ("Bot zieht eine Karte") verdrängt
- Gegner-Chips in Zugrichtung sortiert: der Chip ganz links ist immer der Spieler, der direkt nach dir dran ist
- Geber per ⭐ direkt am Gegner-Chip markiert; die Topbar zeigt nur noch "R3" (bzw. "R3 · Du gibst ⭐") - dauerhaft mehr Platz
- Kartenanzahl und Punkte in den Chips fett hervorgehoben; Topbar-Icons rücken auf schmalen Displays enger zusammen (kein Umbruch)

## [1.6.0] - 2026-07-02

### Added
- Bots reagieren mit Emotes aufs Spielgeschehen - zufällig und leicht zeitversetzt, nie vorhersehbar: Grummeln (😤), wenn jemand den Ablagestapel nimmt; gelegentlicher Pik-Dame-Bluff vor dem Ziehen; Schreck (😱) und Jubel (🎉), wenn eine Pik Dame ausgelegt wird; Reaktionen aufs Rundenende
- Zwei neue Rundenstart-Sprüche ("Der lange Aal schlackert im Nebel", "Per aspera ad astra")

### Changed
- Regel-Fix: Ausmachen geht nur noch per Abwurf der letzten Karte. Auslegen/Anlegen, das die Hand komplett leeren würde, wird abgelehnt - mindestens eine Karte muss für den Abwurf übrig bleiben (die Pflichtkarte vom Ablagestapel führt nie in eine Sackgasse). Die Spielregeln in der App wurden entsprechend ergänzt (DE/EN)

## [1.5.0] - 2026-07-02

### Added
- Kreativer Spruch zum Rundenbeginn (24 Stück, DE/EN): alle am Tisch sehen denselben - wichtige Meldungen wie Endspurt-Warnung oder Glücksgriff haben Vorfahrt

## [1.4.0] - 2026-07-02

### Added
- Erfolgs-Badges: 8 Auszeichnungen (🏆 Erster Sieg, 🚀 Hand aus!, ♠ Damensammler, 👑 Dreifache Dame, 😱 Autsch!, 💯 Punktekönig, 🔥 Siegesserie, 🐢 Comeback) - frisch verdiente werden am Spielende im Ergebnis-Overlay gefeiert, die Sammlung erscheint in der Statistik-Tabelle
- "Letzte Runde?"-Ansage: Steht jemand bei 800+ Punkten, warnt zu Rundenbeginn eine deutliche Endspurt-Meldung (6 Sekunden, zweisprachig), dass die 1000er-Schwelle das Spiel beendet

## [1.3.0] - 2026-07-02

### Added
- Bot-Schwierigkeit einstellbar (Hausregeln): Leicht, Mittel, Schwer, Zen-Meister. Leicht spielt wie ein Anfänger (übersieht Chancen, wirft zufällig ab), Schwer gibt die Pik Dame nie freiwillig her, der Zen-Meister zählt zusätzlich Karten (wirft "tote" Kombinationen ab, deren Partner nicht mehr im Umlauf sind) und schaltet im Endspiel auf Schadensbegrenzung um
- Globale Server-Statistik im Statistik-Overlay: Partien, Runden, ausgelegte und auf der Hand erwischte Pik Damen, "Hand aus"-Runden - anonym über alle Spiele aggregiert
- Neue Familienregel: Pro Spieler nur EIN Satz je Kartenwert - weitere Karten dieses Werts werden angelegt statt einen zweiten Stapel zu eröffnen (Folgen/Straßen sind weiterhin mehrfach erlaubt)

### Fixed
- Bots werfen nie mehr einen Joker ab: harte Garantie in der Abwurf-Logik, alle Notfall-Pfade bevorzugen Nicht-Joker, und bei einer Nur-Joker-Hand werden die Joker an eigene Auslagen angelegt statt verschenkt

### Changed
- Benachrichtigungen (Toasts) erscheinen jetzt zentriert in der Bildmitte und bleiben länger stehen (4 statt 2,6 Sekunden)
- Fehlermeldungen des Servers (z.B. "Ablagestapel kann nicht aufgenommen werden") erscheinen zusätzlich als 5 Sekunden langer Toast in der Bildmitte

## [1.2.0] - 2026-07-02

### Added
- Sprachumschalter Deutsch/Englisch (🌐-Button im Hauptmenü, Standard: Deutsch, pro Gerät gespeichert) - komplette Oberfläche, Spielregeln, Spiel-Log und Fehlermeldungen werden übersetzt; jeder Spieler am Tisch kann seine eigene Sprache nutzen

### Changed
- Spielregeln-Button aus der Topbar entfernt (Regeln bleiben im Hauptmenü erreichbar)

## [1.1.0] - 2026-07-02

### Added
- Spielregeln-Übersicht in der App: 📖-Button im Hauptmenü und ❓-Button in der Topbar öffnen die kompletten Regeln (Ziel, Glücksgriff, Zugablauf, Kombinationen mit Ring-Folgen, Joker, Punkte, Spielende)

## [1.0.2] - 2026-07-02

### Changed
- Ingame-Version steht jetzt rechtsbündig auf der Zeile von "Du bist am Zug" (kostet keine eigene Zeile mehr, auch im Querformat sichtbar)

## [1.0.1] - 2026-07-02

### Changed
- Die Bestätigung beim Umschalten der Anzeigegröße erscheint jetzt mittig im Bild
- Versionsnummer auch im Spiel sichtbar (rechts unter der Topbar) - Tap öffnet "Was ist neu?"

## [1.0.0] - 2026-07-02

Erstes stabiles Release - das komplette Familien-Kartenspiel als Web-App.

### Added
- Vollständige Pik-Dame-Regeln: 110 Karten (2 Decks + 6 Joker), 15 Handkarten, 2-4 Spieler
- Eigene Stapel pro Spieler: Anlegen und Joker-Tausch nur an den eigenen Auslagen
- Zirkuläre Folgen (Ring): K-A-2 ist gültig, maximal 13 Karten
- Zwei-Phasen-Ablagestapel: erst die oberste Karte (muss sofort gelegt werden), dann der Rest
- Glücksgriff beim Abheben vor dem Verteilen (Pik Dame/Joker sofort auf die Hand)
- Joker-Tausch, Hand-aus-Verdopplung, Punkteschwelle, Patt-Regel, Runde aufgeben
- Joker an Sätzen ohne Farb-Rückfrage (kanonische Default-Farbe); bei Folgen bleibt die Wahl oben/unten

### Multiplayer & Bots
- Spiel-Sessions mit 6-stelligen Codes, Beitritt per Link oder QR-Code
- Bots füllen freie Plätze und übernehmen bei Verbindungsabbruch nahtlos
- Reconnect mit Code + gespeicherter Spieler-ID
- Emotes (inkl. Pik-Dame-Minikarte) mit Server-Whitelist und Rate-Limit

### Oberfläche
- Mobile-First mit Desktop-Support (Chrome/Edge/Firefox/Safari), Querformat-Grid-Layout
- PWA: Home-Bildschirm-App mit Icons, Wake Lock, Vollbild-Modus (wo unterstützt)
- Anzeigegröße umschaltbar (Normal/Groß/Sehr groß) - für alle Altersklassen
- Anlege-Hinweise: passende eigene Auslagen leuchten grün, wenn eine Karte gewählt ist
- Pik-Dame-Ankündigung im Raid-Warning-Stil, Konfetti bei eigenem Rundensieg
- Handkarten ein-/ausklappbar, Sortierung nach Farbe/Wert, Zieh-Highlight
- Ablagestapel-Vorschau, Punkteverlauf-Chart, Statistik-Seite, Aktions-Toasts
- Modernes Graphit-Teal-Design mit Themes (Studio/Nacht/Herz)

### Hosting & Betrieb
- Läuft dependency-arm (nur `ws`) - auch in iOS CodeApp auf dem iPhone-Hotspot
- Docker-Betrieb für bis zu 200 parallele Spiele: Heartbeat, deployment-feste
  Sessions (Snapshot/Restore), nicht-blockierende atomare Persistenz,
  IP-Brute-Force-Schutz, `/statusz`-Metriken, öffentlicher Modus ohne Profildaten
- Gemessen: ~117 KB Heap pro aktivem Spiel; Speicher wird beim Session-Ende sofort frei
