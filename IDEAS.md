# Ideen und Entscheidungen

Stand: 25. Dezember 2026. Hier steht, was für das Spiel besprochen wurde, was davon umgesetzt ist und was noch offen ist.

## Offene Ideen

### Kantine (Stockwerk)
- **Umgebung:** rutschige Suppenpfützen und rollende Tabletts
- **Boss:** die Kantinenchefin mit Schöpfkelle, Angriffe Kellenschlag und Suppenwelle

### Chefetage (Stockwerk)
- **Umgebung:** Teppich, Marmor und Drehtüren
- **Boss:** der Vorstand, drei Gegner auf einmal, die sich gegenseitig schützen

Beide Stockwerke sollten folgen, wenn der Serverraum gut ankommt. Wie er sollen sie im Personalbüro wählbar sein und durch Siege freigeschaltet werden.

### Neue Gegner
Gesucht ist Verhalten, das es noch nicht gibt. Die Uhrzeiten sind grobe Vorschläge.

| Gegner | Verhalten | Ab etwa |
|---|---|---|
| Büroklammer-Dieb | klaut Erfahrung und läuft weg, besiegt gibt er alles doppelt zurück | 12 Uhr |
| Kopierer | stellt Kopien von Gegnern in seiner Nähe her, also zuerst ausschalten | 13 Uhr |
| Praktikumsbericht | dicker Papierstapel, wird mit jedem Treffer kleiner und schneller | 11 Uhr |
| Drehstuhl-Raser | nimmt Anlauf und rast geradeaus, prallt an Möbeln ab | 14 Uhr |
| Betriebsprüfer | trägt einen Aktenschild und ist nur von hinten oder durch Pfützen und Pflanzen verwundbar | 15 Uhr |
| Virus-Mail (nur Serverraum) | bleibt liegen und explodiert, wenn man ihr zu nah kommt | 11 Uhr |

- **Reihenfolge:** Dieb und Kopierer zuerst, weil beide zwingen, das Ziel zu wechseln, statt nur auszuweichen. Danach die Bosse Serverschrank und Hacker.
- **Schwierigkeit:** Neue Gegner sollten vorhandene ersetzen statt dazuzukommen, sonst wird der Tag schwerer.

### Neue Bosse
Im Serverraum sind die ersten beiden Bosse bisher dieselben wie im Großraumbüro. Die Bosse für Kantine und Chefetage stehen oben bei ihren Stockwerken.

| Boss | Wo und wann | Angriffe |
|---|---|---|
| Serverschrank | Serverraum, 12 Uhr statt Drucker | setzt Kabel unter Strom, startet Fehlermeldungen |
| Hacker | Serverraum, 15 Uhr statt Meeting | teleportiert sich, vertauscht kurz die Steuerung |
| Kaffeemaschine | Großraumbüro, 12 Uhr im Wechsel mit dem Drucker | heiße Pfützen, Dampfstrahl im Kreis |

### Neue Waffen
Jede Waffe bekommt eine Ausstattung, eine Superwaffe, eine eigene Figur und eine Aufgabe zum Freischalten.

| Waffe | Wirkung | Ausstattung | Superwaffe | Figur |
|---|---|---|---|---|
| Haftnotizen | kleben an Gegnern, bremsen sie und platzen dann | Textmarker: mehr kritische Treffer | Zettelwirtschaft: springt auf Nachbarn über | Projektmanagerin |
| Aktenkoffer | fliegt als Bumerang hin und zurück | Aktenwagen: Geschosse werden größer | Rollkoffer: zieht Gegner mit | Außendienstler |
| Ventilator | bläst Gegner in einem Kegel weg | Verlängerungskabel: stärkerer Rückstoß | Klimaanlage: friert Gegner kurz ein | Haustechnikerin |

| Waffe | Mögliche Aufgabe zum Freischalten |
|---|---|
| Haftnotizen | drei Ausstattungen auf Stufe 5 bringen |
| Aktenkoffer | den Chef im Großraumbüro ohne Krankenschein besiegen |
| Ventilator | im Serverraum gewinnen |

- **Reihenfolge:** eine Waffe nach der anderen, jeweils mit dem Bot nachgemessen.
- **Zu beachten:** Je mehr Waffen es gibt, desto seltener taucht die passende Ausstattung auf. Das muss ausgeglichen werden.

### Gemeinsame Bestenliste für die tägliche Schicht
Bisher vergleicht man sich über den kopierten Ergebnistext. Eine Bestenliste müsste die Ergebnisse zentral speichern, das Spiel bräuchte also zum ersten Mal einen Server.

## Noch zu prüfen
- **Sounds:** Musik und Effekte wurden noch nicht nach Gehör abgestimmt, besonders die Sirene beim Feueralarm.
- **Handy:** Getestet ist nur die Handyansicht im Desktop-Browser, kein echtes Gerät.
- **Montag und Quartalsabschluss:** Dazu gibt es erst wenige Messrunden (siehe unten).

## Umgesetzt

| Idee | Inhalt |
|---|---|
| Grundspiel | Arbeitstag von 9 bis 17 Uhr, eine Stunde dauert eine Minute. Bosse sind der Drucker (12 Uhr), das Meeting (15 Uhr) und der Chef (17 Uhr), danach freiwillige Überstunden |
| Gehalt und Büro-Shop | Jede Runde bringt Geld für sechs dauerhafte Verbesserungen |
| Härtere Tage | Montag und Quartalsabschluss, jeweils durch einen Sieg am vorigen Tag freigeschaltet |
| Spielbare Kollegen | Praktikantin, Hausmeister und IT-Kollegin mit eigener Startwaffe und Eigenheit |
| Zufallsereignisse | Feueralarm, Stromausfall und Geburtstagskuchen |
| Neue Waffen | Laserpointer, Gummiband und Zimmerpflanze, freigeschaltet durch Erfolge |
| Neue Gegner | Quasselkollege, Excel-Tabelle und Berater |
| Eine Figur pro Waffe | Buchhalterin, Barista, Abteilungsleiter, Azubi und Gärtnerin. Boni und Mali stehen als Werte auf den Karten |
| Figuren durch Aufgaben | Figuren kosten kein Geld mehr, siehe Entscheidungen |
| Erfolge | Dreizehn Stück, die Geld oder Waffen bringen |
| Serverraum | Enge Gänge, Kabel unter Strom und das Zwangs-Update als Boss, freigeschaltet durch einen Sieg über den Chef |
| Tägliche Schicht | Gleiche Bedingungen für alle am selben Datum, Ergebnis zum Kopieren |
| Fortschrittsbalken | Zeigt den Arbeitstag mit Bild und Uhrzeit der drei Bosse, in den Überstunden die Zeit bis zum nächsten zufälligen Boss |
| Deutsch und Englisch | Sprachschalter auf dem Startbildschirm, die Wahl wird gespeichert |
| Installierbare App | Als PWA installierbar und ohne Netz spielbar |

## Entscheidungen

### Genre und Thema
Ein Survivors-Spiel, weil es im Browser ohne Server läuft, mit Tastatur und Touch funktioniert und sich gut erweitern lässt. Beim Thema hat sich der Büro-Albtraum gegen eine Tiefsee-Variante durchgesetzt.

### Schwierigkeit
Der normale Tag im Großraumbüro soll so schwer bleiben, wie er ist. Nach jeder Änderung an Gegnern, Waffen oder Ereignissen wird mit dem Bot nachgemessen. Neue Waffen werden an die Stärke der vorhandenen angeglichen.

Richtwerte ohne Shop-Käufe, mit allen freigeschalteten Waffen:

| Ort | Bot | Gewonnen |
|---|---|---|
| Großraumbüro | klug | 50 von 80 |
| Großraumbüro | zufällig | 8 von 80 |

Frühere Messungen mit dem klugen Bot lagen zwischen gut 50 und knapp 70 %, solche Schwankungen sind also normal. Mit einigen Shop-Käufen gewann er am Montag und am Quartalsabschluss je 5 von 9 Runden. Der Serverraum darf spürbar schwerer sein: Dort gewann der Bot 8 von 24 Runden, er weicht den Kabeln aber nicht aus.

### Spielfiguren
- **Freischalten:** nicht über Geld, sondern über die eigene Startwaffe. Praktikantin, Hausmeister und IT-Kollegin kommen dazu, sobald ihre Waffe befördert ist. Bei den fünf weiteren muss man mit der beförderten Waffe auch den Tag überstehen, egal in welchem Stockwerk. Muss die Waffe selbst erst freigeschaltet werden, gilt das zuerst, auch wenn sie in der täglichen Schicht schon angeboten wird. Früher gekaufte Figuren bleiben erhalten.
- **Boni und Mali:** Die angezeigten Werte werden aus `src/data/career.js` berechnet, verglichen mit dem Sachbearbeiter.
- **Erfolge:** „Teamgeist“ verlangt weiterhin nur die ersten vier Figuren, „Betriebsausflug“ alle neun.

Der kluge Bot gewann im Großraumbüro am normalen Tag ohne Shop-Käufe von je 80 Runden:

| Figur | Gewonnen |
|---|---|
| Hausmeister | 62 |
| Gärtnerin | 44 |
| Sachbearbeiter | 42 |
| IT-Kollegin | 41 |
| Barista | 38 |
| Azubi | 33 |
| Abteilungsleiter | 31 |
| Buchhalterin | 30 |
| Praktikantin | 24 |

Der Bot mischt nie neu, den Vorteil des Azubis nutzt er also nicht.

### Tägliche Schicht
- Ab dem 1. Januar 2027 kommen alle neun Figuren vor. Frühere Tage behalten ihre Figur, damit schon gespielte Ergebnisse stimmen.
- Figur, Stockwerk, Arbeitstag, Reihenfolge der Ereignisse und Upgrade-Angebote hängen nur vom Datum ab. Gegner erscheinen weiterhin zufällig.
- Shop-Käufe zählen nicht, dafür sind alle Waffen verfügbar.
- Montags ist „Montag“, am letzten Tag eines Quartals „Quartalsabschluss“.

### Sprache
Ohne gespeicherte Wahl startet das Spiel auf Deutsch, die Browsersprache spielt keine Rolle. Die tägliche Schicht ist in beiden Sprachen gleich.

### Installierbare App
- Die Seite kommt zuerst aus dem Netz, damit neue Versionen sofort ankommen. Die gespeicherte Kopie springt nur ohne Netz ein oder wenn es länger als vier Sekunden braucht.
- Bleibt die App im Hintergrund offen, lädt sie eine neue Version bei der Rückkehr, aber nur auf dem Startbildschirm und nie während einer Runde.
- Die Schriften liegen im Build statt bei Google Fonts, damit sie auch ohne Netz da sind.

### Name
Das Spiel heißt „Feierabend: Cubicle Survivors“, in beiden Sprachen gleich. Zuerst hieß es nur „Feierabend“, danach nur „Cubicle Survivors“. Der zweite Teil macht Thema und Genre auch auf Englisch sofort klar, und eine Websuche fand kein gleichnamiges Spiel. Eine Markenprüfung gab es nicht.

- **Schon vergeben:** „Clocking Out“, „Survive Till Five“ und „Office Survivors“
- **Verworfen:** „Quitting Time“, „Dead by Five“, „Staplegeddon“ und „Overtime Survivors“
- **Möglicher Untertitel:** „Make It to Five“
