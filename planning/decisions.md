# Entscheidungen

Getroffene Entscheidungen und Messwerte zur Schwierigkeit. Offene Ideen stehen in [backlog.md](backlog.md).

## Genre und Thema
Ein Survivors-Spiel, weil es im Browser ohne Server läuft, mit Tastatur und Touch funktioniert und sich gut erweitern lässt. Beim Thema hat sich der Büro-Albtraum gegen eine Tiefsee-Variante durchgesetzt.

## Schwierigkeit
Der normale Tag im Großraumbüro soll so schwer bleiben, wie er ist. Nach jeder Änderung an Gegnern, Waffen oder Ereignissen wird mit dem Bot nachgemessen. Neue Waffen werden an die Stärke der vorhandenen angeglichen.

Richtwerte ohne Shop-Käufe, mit allen freigeschalteten Waffen:

| Ort | Bot | Gewonnen |
|---|---|---|
| Großraumbüro | klug | 91 von 160 |
| Großraumbüro | zufällig | 10 von 160, noch ohne Rolle |
| Serverraum | klug | 89 von 160 |
| Kantine | klug | 83 von 160 |

Frühere Messungen mit dem klugen Bot lagen zwischen gut 50 und knapp 70 %, solche Schwankungen sind also normal. Mit einigen Shop-Käufen gewann er am Montag und am Quartalsabschluss je 5 von 9 Runden. Der Serverraum darf spürbar schwerer sein. Den Kabeln dort weicht der Bot nicht aus, er schneidet also schlechter ab als ein Mensch.

**Leben der Bosse:** immer runde Tausender (Enrico, 26.12.2026). 12 Uhr 1.000, 15 Uhr 4.000, 17 Uhr 18.000 bis 20.000. Mit der Umstellung von 950, 3.600 und 19.500 gewann der kluge Bot im Großraumbüro 112 statt 118 von 200 Runden, im Serverraum 95 von 200 und in der Kantine 46 von 100. Erkältete Kollegin und Mikromanagerin waren dabei noch nicht im Spiel, mit ihnen waren es im Großraumbüro 70 von 100.

## Ausweichrolle
- **Wirkung:** Auf dem Bürostuhl rollt man 180 Pixel in Laufrichtung, 0,35 Sekunden lang und dabei unverwundbar. Suppe, Bremser und Tabletts wirken so lange nicht, Möbel halten auf. Die Ladezeit von 6 Sekunden läuft ab dem Losrollen. Alle haben die Rolle von Anfang an.
- **Anzeige:** Der gelbe Ring unter der Spielfigur füllt sich wieder und blitzt am Ende kurz weiß auf, auf dem Handy füllt sich auch der Knopf.
- **Nicht mit der Waffe verwechseln:** Der Stuhl der Rolle ist orange, steht aufrecht, und die Figur sitzt darauf. Die Stühle der Waffe sind blau und drehen sich.
- **Nichts aus Versehen auswählen:** Leertaste und A nehmen in Menüs auch die Auswahl. Wer in der letzten Sekunde vor dem Levelaufstieg oder der Niederlage gerollt ist, kann deshalb kurz (0,9 Sekunden) noch nichts nehmen.
- **Ausgleich:** Gegner halten 8 % mehr aus, in der Kantine 18 % (`foeHp` in `ROLL` in `src/data/days.js`), Bosse bleiben bei ihren vollen Tausendern. Mehr Schaden der Gegner half dagegen kaum.
- **Tägliche Schicht:** Rolle und Ausgleich gelten erst ab dem 1. Januar 2027, damit schon gespielte Tage vergleichbar bleiben.
- **So spielt der Bot:** Er rollt nach 0,2 Sekunden Schrecksekunde dorthin, wo am meisten Platz ist, wenn drei Gegner dicht um ihn herum sind, ein Boss ganz nah ist oder er in einer angekündigten Gefahr steht.

Gemessen am 26.12.2026 mit dem Stand von Version 0.1.47, Sachbearbeiter, normaler Tag im Großraumbüro, alle Waffen, ohne Upgrades, kluger Bot. Die Upgrades sind mit Rolle noch nicht neu gemessen:

| Stand | Gewonnen |
|---|---|
| Vorher, ohne Rolle | 182 von 320 |
| Mit Rolle, ohne Ausgleich | 132 von 200 |
| dazu 15 % mehr Schaden der Gegner | 102 von 160 |
| dazu 5 % mehr Leben der Gegner | 98 von 160 |
| **dazu 8 % mehr Leben, eingebaut** | 91 von 160 |
| dazu 10 % mehr Leben | 91 von 160 |

In den anderen Stockwerken, je 160 Runden. „Nachher“ enthält schon die feinere Grafik aus 0.1.50, die am Spielablauf nichts ändert:

| Ort | Vorher | Nachher |
|---|---|---|
| Serverraum, 8 % mehr Leben | 97 | 89 |
| Kantine, 8 % mehr Leben | 74 | 103 |
| **Kantine, 18 % mehr Leben, eingebaut** | 74 | 83 |
| Kantine, 28 % mehr Leben | 74 | 70 |

In der Kantine hilft die Rolle dem Bot am meisten, vermutlich gegen die Kellenschläge. Mit früheren Messungen zusammen gewann er dort vorher 175 von 360 Runden (49 %), 18 % liegt also am nächsten.


## Streichen
- **Für alle:** Einmal pro Runde darf jeder eine Waffe oder Ausstattung aus den Angeboten streichen, auch in der täglichen Schicht. Das Upgrade „Veto“ gibt weitere Male dazu, dort zählt es wie alle Käufe nicht.
- **Was passiert:** Das Gestrichene kommt an diesem Tag nicht wieder, nur seine Karte wird ersetzt. Die übrigen neuen Waffen oder Ausstattungen rücken nach, sonst käme insgesamt seltener etwas Neues. Was man schon trägt, bleibt, wird aber nicht mehr verbessert. Beförderung, kleine Boni und Butterbrot lassen sich nicht streichen.
- **Schwierigkeit:** Der normale Tag wird etwas leichter. Ohne Käufe gewann der kluge Bot vorher 105 von 200 Runden, mit einmal Streichen 125 von 200.

## Upgrades im Büro-Shop
- **Zehn Stufen, wo es passt** (Enrico, 26.12.2026): neun der 14 Upgrades. Bei Betriebsrat, Veto, Krankenschein, Stammplatz und Gleitzeit lässt sich die Wirkung nicht weiter teilen, und mehr davon würde das Spiel deutlich leichter machen.
- **Kleinere Stufen, gleiches Maximum:** Sitzkissen 40 Leben, Lesebrille 20 % Schaden, Fortbildung 6 % Erfahrung, Kündigungsschutz 0,1 Sekunden. Weiche Einlagen geben jetzt 10 statt 9 % Tempo.
- **Höheres Maximum:** Gehaltserhöhung 60 statt 30 %, Namensschild 50 statt 20 %, Essensmarken 50 statt 30 %, Thermoskanne 0,5 statt 0,2 Leben pro Sekunde (Enrico, 26.12.2026: 0,2 waren zu schwach).
- **Preise nach Nutzen** (Enrico, 26.12.2026): rund 180 € je Prozentpunkt, den der Bot mit dem voll ausgebauten Upgrade häufiger gewinnt, zusammen 25.400 €. Jede Stufe kostet mehr als die vorige.
- **Dauer bis zum Maximum:** Enrico möchte mehr als 15 Siege. Mit 680 € je Sieg am normalen Tag und der Gehaltserhöhung nebenbei sind es dort rund 29. Wer alle Stockwerke und Arbeitstage reihum gewinnt, braucht rund 17. Niederlagen, Erfolge und Zielvereinbarungen sind nicht mitgerechnet.
- **Alte Spielstände:** Die Wirkung bleibt mindestens gleich, und was heute weniger kostet als damals bezahlt, gibt es als Geld zurück.

Gemessen in 1.200 Runden mit klugem Bot und Sachbearbeiter am Quartalsabschluss im Großraumbüro. In jeder Runde war jedes Upgrade mit halber Wahrscheinlichkeit voll ausgebaut, der Bot gewann 65 %. Der Standardfehler liegt bei 2,7 Prozentpunkten, die Reihenfolge naher Werte ist also Zufall. Die Thermoskanne ist nach ihrer Verstärkung in 600 weiteren Runden gemessen, mit einem Standardfehler von 3,9. Alle Werte stammen aus der Zeit vor der Ausweichrolle. Nachmessen mit `node tests/simulation.js --rounds 600 --day 2 --upgrades random`.

| Upgrade | Häufiger gewonnen, gemessen | Preis zusammen |
|---|---|---|
| Krankenschein | +19,4 | 3.500 € |
| Stammplatz | +17,2 | 3.100 € |
| Lesebrille | +16,5 | 3.000 € |
| Sitzkissen | +10,6 | 1.900 € |
| Gleitzeit | +10,1 | 1.800 € |
| Namensschild | +9,1 | 1.600 € |
| Fortbildung | +6,4 | 1.200 € |
| Veto | +6,1 | 1.100 € |
| Essensmarken | +4,9 | 900 € |
| Thermoskanne | +4,9 | 900 € |
| Weiche Einlagen | +4,0 | 700 € |
| Kündigungsschutz | +3,8 | 700 € |

Geschätzt statt gemessen:

| Upgrade | Grund | Preis zusammen |
|---|---|---|
| Betriebsrat | Der Bot mischt nie neu. Angenommen ist derselbe Nutzen wie beim Veto. | 1.100 € |
| Gehaltserhöhung | Hilft nicht beim Gewinnen. Voll ausgebaut bringt sie am normalen Tag rund 400 € mehr je Sieg und hat sich dort nach zehn Siegen bezahlt gemacht. | 3.900 € |

Mit allen Upgrades gewann der Bot am Quartalsabschluss im Serverraum 56 von 60 Runden, vor der Umstellung 92 von 100. Der Unterschied kann Zufall sein, leicht war es schon vorher. Ohne Käufe ändert sich nichts.

### Frühere Messungen
Vor den zehn Stufen, die acht neueren Upgrades kamen mit Version 0.1.44. Der erste Entwurf war stärker:

| Nur dieses Upgrade voll ausgebaut, erster Entwurf, normaler Tag im Großraumbüro | Gewonnen |
|---|---|
| Nichts | 105 von 200 |
| Thermoskanne, dreimal 0,2 Leben pro Sekunde | 75 von 100 |
| Thermoskanne, dreimal 0,1 Leben pro Sekunde | 59 von 100 |
| Gleitzeit | 73 von 100 |
| Stammplatz | 72 von 100 |
| Fortbildung, dreimal 4 % | 71 von 100 |
| Veto, dreimal streichen | 63 von 100 |
| Kündigungsschutz, dreimal 0,1 Sekunden | 63 von 100 |
| Namensschild, dreimal 10 % | 62 von 100 |
| Essensmarken, dreimal 20 % | 62 von 100 |

Mit allen damaligen sechs Upgrades gewann der Bot den normalen Tag schon vorher 95 von 100 Mal. Aussagekräftiger ist deshalb der Quartalsabschluss im Serverraum, gemessen vor dessen eigenen Gegnern:

| Gekauft | Gewonnen |
|---|---|
| Die ersten sechs Upgrades, ohne Streichen | 27 von 60 |
| Die ersten sechs Upgrades, einmal Streichen | 40 von 60 |
| Alle, erster Entwurf | 59 von 60 |
| Alle, eingebaut | 56 von 60 |

Die Abschwächung ändert also wenig: Wer alles gekauft hat, hat es auch am schwersten Tag leicht. Weitere Upgrades sollten deshalb keine Stärke mehr dazugeben.

## Personalbüro
- **Vier Bereiche statt einer langen Seite:** Team, Arbeitstag, Shop und Erfolge. Die Bereiche und „Einstempeln“ bleiben beim Scrollen sichtbar, darüber steht die aktuelle Auswahl.
- **Wohin Neues gehört:** alles zu den Figuren ins Team, alles zur nächsten Runde zum Arbeitstag, dauerhafte Käufe in den Shop. Ein fünfter Bereich passt auf schmalen Handys nicht mehr in die Zeile.
- **Auswahl auf dem Startbildschirm:** vier Felder über „Einstempeln“ für Figur, Arbeitsplatz, Arbeitstag und Zielvereinbarung, auch bei Großraumbüro und „Kein Ziel“. Jedes führt direkt zu seiner Auswahl im Personalbüro.
- **Titelbild:** zeigt den gewählten Arbeitsplatz. Boss und Gegner kommen aus `PLACES`, neue Vertreter erscheinen dort von selbst. Nur die Möbel stehen je Stockwerk in `TITLE_FURNITURE` in `src/graphics/render.js`.

## Statistik
Sie soll zeigen, ob die Schwierigkeit für echte Spieler passt, der Bot allein sagt das nicht. Sie steht oben bei den Erfolgen, die Einzelheiten sind zugeklappt, damit die Erfolge erreichbar bleiben.

- **Einzelne Runden statt Zähler:** Gespeichert sind Figur, Stockwerk, Arbeitstag, gekaufte Stufen im Shop und Sieg oder Niederlage (`rounds` im Spielstand). So lassen sich später auch Kombinationen auswerten. Es bleiben die letzten 500 Runden.
- **Upgrades:** Sie beeinflussen die Siegquote stark, deshalb gibt es Gruppen nach gekauften Stufen (`UPGRADE_GROUPS` in `src/data/statistics.js`). Seit den zehn Stufen gibt es 98 statt 34, früher gezählte Runden werden anteilig umgerechnet und bleiben in ihrer Gruppe.
- **Was zählt:** das erste Ende der Runde, Überstunden ändern nichts mehr. Abbrechen gilt als Niederlage, sonst sähe die Quote zu gut aus. Nur vor 10 Uhr zählt es nicht, da hat man sich meist umentschieden. Wer die Seite mitten in der Runde schließt, taucht nicht auf.
- **Tägliche Schicht:** zählt extra, weil dort keine Upgrades gelten und alle Waffen dabei sind.
- **Alte Spielstände:** Frühere Runden sind nicht bekannt, gezählt wird ab Version 0.1.46.

## Bosse im Serverraum
- **Serverschrank um 12 Uhr, Hacker um 15 Uhr:** Sie ersetzen Drucker und Meeting, auch in den Überstunden. Welcher Boss wen vertritt, steht je Stockwerk in `PLACES` in `src/data/days.js`.
- **Bilder der Erfolge:** Wer eine Waffe freischaltet, zeigt die Waffe. Alle anderen haben ein eigenes Bild passend zum Namen (`src/graphics/badges.js`) statt eines Geldscheins, die Prämie steht im Text (Enrico, 25.12.2026).
- **Erfolge:** Der Serverschrank zählt wie der Drucker für „Papierstau behoben“ und „Papierlos“, der Hacker wie das Meeting für „Meeting vertagt“. So lassen sich Gummiband und Rundmail in beiden Stockwerken freischalten.
- **Vertauschte Steuerung:** 1,6 Sekunden Ankündigung, dann 2,6 Sekunden vertauscht, mit Ring, Pfeilen und Text an der Spielfigur. Der Hacker steht dabei still. Der Bot denkt nach 0,6 Sekunden um.
- **Schwierigkeit:** gleich geblieben. Der kluge Bot gewann mit Drucker und Meeting 180 von 400 Runden, mit den neuen Bossen 95 von 200. Zusammen mit Dieb und Kopierer waren es danach 108 von 200.

## Gegner im Serverraum
Im Serverraum sollen nicht dieselben Gegner erscheinen wie im Büro (Enrico, 26.12.2026). Jeder hat dort einen Vertreter: Fehlermeldung, Datenpaket, Festplatte, Router, Pop-up-Fenster, Logdatei, Datenkrake und Backup-Laufwerk. Nur Berater, Quasselkollege, Mikromanagerin und erkältete Kollegin kommen überall vor.

- **Gleiche Werte, gleiches Verhalten:** Vertreter erben beides vom Original (`like` in `src/data/foes.js`). Das Verhalten im Code fragt nach `e.role`, also wen jemand vertritt, Zeichnung und Hinweis nach `e.k`. Anteile je Stockwerk stehen in `PLACES` in `src/data/days.js`.
- **Keine Haftnotizen mehr:** Vorher ersetzte die Fehlermeldung nur 60 % davon, jetzt alle.
- **Virus-Mail:** Sie ersetzt ab 11 Uhr ein Viertel der Festplatten, höchstens fünf liegen gleichzeitig herum. Kommt man ihr zu nah, explodiert sie nach einer Sekunde und trifft auch Gegner. Wer sie vorher abschießt, entschärft sie. Was sie selbst in die Luft jagt, zählt als erledigt, sie selbst dann nicht.
- **Schwierigkeit:** gleich geblieben. Der kluge Bot gewann vorher 172 und nachher 176 von 320 Runden. Er weicht einer gezündeten Virus-Mail aus, einer ruhenden aber kaum. Für das Großraumbüro ändert sich nichts.

## Dieb und Kopierer
Beide ersetzen im Tagesablauf vorhandene Gegner, der Dieb ab 12 Uhr und der Kopierer ab 13 Uhr. Es gibt höchstens einen von jeder Sorte, und nach dem Erscheinen dauert es mindestens 16 beziehungsweise 18 Sekunden bis zum nächsten. Dazwischen kommen Haftnotizen.

- **Dieb:** Er stiehlt nur Erfahrung, die auf dem Boden liegt, höchstens sechs Klammern. Auf der Flucht ist er immer langsamer als der Spieler, bleibt in der Nähe und behält die Beute, bis er besiegt ist. Außerhalb des Bildes zeigt ein gelber Pfeil auf ihn. Was er doppelt zurückgibt, kann kein Dieb noch einmal stehlen.
- **Kopierer:** Höchstens sechs graue Kopien gleichzeitig, mit 80 % der Ausdauer. Sie bringen keine Erfahrung und zählen nicht als erledigt, damit sich das Farmen nicht lohnt. Ist der Kopierer besiegt, verschwinden sie.

Gemessen mit dem Sachbearbeiter am normalen Tag im Großraumbüro:

| Bot | Vorher | Nachher |
|---|---|---|
| klug | 162 von 320 | 170 von 320 |
| zufällig | 4 von 80 | 10 von 80 |

In der ersten Runde (`--weapons start`) gewann der kluge Bot nachher 35 von 80 Runden, im Serverraum mit allen Waffen 37 von 80.

## Erkältete Kollegin und Mikromanagerin
Beide zwingen dazu, die Position zu ändern, statt nur mehr Schaden zu machen. Sie kommen in allen Stockwerken vor, höchstens zwei von jeder Sorte gleichzeitig, und ersetzen im Tagesablauf zum Teil Telefon, Dieb und E-Mail.

- **Erkältete Kollegin, ab 14 Uhr:** Sie bleibt stehen und holt 0,9 Sekunden lang Luft, ein roter Kreis zeigt, wohin sie niest. Die Richtung steht dann fest. Die Wolke bleibt 2,6 Sekunden und schadet der Spielfigur und anderen Gegnern, aber weder ihr selbst noch Bossen.
- **Mikromanagerin, ab 15 Uhr:** In ihrem sichtbaren Blickfeld laden Waffen mit 60 % der Geschwindigkeit, ein Auge über der Spielfigur zeigt es an. Sie dreht sich langsamer, als man um sie herumlaufen kann. Zwei bremsen nicht stärker als eine. Kaffeetassen laden nicht und bleiben unberührt. Bei Feueralarm und Stromausfall schaut sie nicht hin, weil man ihr Blickfeld im Dunkeln nicht sehen würde.

Gemessen mit dem Sachbearbeiter am normalen Tag. Der Bot weicht der Wolke aus, aber weder der Ankündigung noch dem Blick:

| Ort | Bot | Vorher | Nachher |
|---|---|---|---|
| Großraumbüro | klug | 169 von 320 | 183 von 320 |
| Großraumbüro | zufällig | 23 von 240 | 17 von 240 |
| Serverraum | klug | 176 von 320 | 166 von 320 |
| Kantine | klug | 98 von 200 | 101 von 200 |

## Waffen freischalten
- **Von Anfang an:** Tacker, Kaffeetassen, Locher und Verschütteter Kaffee, genau genug für die vier Waffenplätze. Noch weniger würde die ersten Runden alle gleich aussehen lassen.
- **Bürostuhl:** 300 Gegner in einer Runde erledigen. **Rundmail:** das Meeting oder den Hacker besiegen. Turnschuhe und Magnet gibt es trotzdem von Anfang an, weil sie auch ohne die Waffe nützen.
- **Gummiband:** eine Waffe befördern. **Zimmerpflanze:** den Tag im Großraumbüro überstehen. **Schaumstoffblaster:** 500 Gegner in einer Minute, aber erst nach dem ersten Sieg. Vorher reichten für Gummiband und Zimmerpflanze der Drucker und Level 20, dadurch kam fast alles in einer Runde.
- **Prämien getauscht:** „Karriereleiter“ und „Endlich Feierabend“ schalten jetzt Waffen frei. Ihre 100 € und 200 € gibt es dafür für „Papierstau behoben“ und „Grüner Daumen“.
- **Alte Spielstände:** Wer vor der Sperre schon gespielt hat, behält Bürostuhl und Rundmail. Wer Gummiband oder Zimmerpflanze nach den früheren Aufgaben hatte, behält sie auch, ohne die neuen Erfolge geschenkt zu bekommen (`formerly` im Spielstand).
- **Einarbeitungszeit:** Solange Bürostuhl oder Rundmail gesperrt ist, halten Gegner je gesperrter Waffe 20 % weniger aus, außer in der täglichen Schicht. So bleiben die vier Startwaffen und das spätere Spiel unverändert. Die Stärke steht als `TRAINING` in `src/data/days.js`.

Gemessen an der ersten Runde, also ohne Käufe und ohne Erfolge (`--weapons start`):

| Erste Runde | Bot klug | Bot zufällig |
|---|---|---|
| Vorher, Bürostuhl und Rundmail sofort dabei | 106 von 240 | 42 von 240 |
| Gesperrt, ohne Einarbeitungszeit | 32 von 120 | 4 von 120 |
| Gesperrt, 12 % je Waffe | 48 von 120 | 11 von 120 |
| Gesperrt, 20 % je Waffe | 51 von 120 | 13 von 120 |
| Gesperrt, 25 % je Waffe | 53 von 120 | 12 von 120 |

**Neue Reihenfolge:** Die erste Runde ist nicht schwerer geworden, der kluge Bot gewann vorher 51 und nachher 64 von 120, der zufällige 2 und 5 von 60. Über sechs Runden hintereinander gewann der kluge Bot 141 von 240 vorher und 127 nachher, der zufällige 25 und 15 von 150.

Neue Waffen je Runde im Durchschnitt, ohne Käufe, gemessen mit einem Prototyp:

| Bot | Stand | Runde 1 | Runde 2 | Runde 3 |
|---|---|---|---|---|
| klug (40 Spielstände) | vorher | 4,9 | 0,9 | 0,2 |
| klug (40 Spielstände) | nachher | 3,5 | 1,2 | 0,6 |
| zufällig (25 Spielstände) | vorher | 2,8 | 1,4 | 1,0 |
| zufällig (25 Spielstände) | nachher | 2,4 | 0,6 | 0,6 |

Wer gleich die erste Runde gewinnt, bekommt weiterhin meist fünf Waffen auf einmal (18 von 40). Dem zufälligen Bot fehlte nach sechs Runden die Zimmerpflanze in 13 von 25 Spielständen und der Schaumstoffblaster in 19, vorher je in einem.

## Kleine Boni
Mit vier Waffen, vier Ausstattungen und allen Beförderungen ist etwa ab Level 44 alles voll. Danach gab es bei jedem Aufstieg nur noch das Butterbrot.

- **Drei Boni ohne Obergrenze:** Fleißsternchen (2 % Schaden), Kurzer Dienstweg (1 % Tempo) und Nervenkeks (5 Leben). Sie gelten nur für die laufende Runde und zählen zusammen, nicht aufeinander.
- **Nur zum Auffüllen:** Sie kommen erst, wenn weniger als zwei normale Angebote übrig sind. Das Butterbrot bleibt immer als letzte Karte dabei.
- **Tägliche Schicht:** erst ab dem 1. Januar 2027, damit schon gespielte Tage dieselben Angebote behalten.
- **Schwierigkeit:** gleich geblieben. Der kluge Bot gewann im Großraumbüro vorher 59 und nachher 55 von 100 Runden. Er sammelt an einem normalen Tag höchstens sieben Boni und meist gar keinen, mehr werden es erst in den Überstunden.

## Stockwerke
- **Alles je Stockwerk an einer Stelle:** Gehalt, Bosse, eigene Gegner und Erfolge stehen in `PLACES` in `src/data/days.js`. Der Code fragt nicht nach einzelnen Stockwerken, außer beim Großraumbüro als Normalfall.
- **Sieg im Serverraum:** Er bringt den Erfolg „Update verschoben“ mit 250 € und schaltet die Kantine frei.
- **Kantine:** Esstische, Suppe, Tabletts und Kantinenchefin sind fertig, Spülmaschine und Warteschlange ersetzen Drucker und Meeting und zählen für dieselben Erfolge. Sie zahlt 50 % mehr und kommt ab dem 1. Januar 2027 an etwa einem Viertel der täglichen Schichten vor. Suppe schadet nicht, sondern lässt Spielfigur und Gegner rutschen. Tabletts treffen beide. Jeder normale Gegner hat einen Vertreter mit gleichen Werten, nur die Suppenterrine hinterlässt zusätzlich eine kleine Pfütze.
- **Schwierigkeit der Kantine:** Mit den ersten Werten gewann der kluge Bot 55 von 160 Runden, mit weniger Tischen, weniger Schaden und einer schwächeren Kantinenchefin 46 von 105. Mit Spülmaschine und Warteschlange blieb es bei 46 von 108, mit den eigenen Gegnern waren es 104 von 200 (56 und 48 von je 100). Mit 19.500 statt 17.500 Leben für die Kantinenchefin sind es 98 von 200, also etwa 6 Prozentpunkte weniger als im Serverraum (176 von 320). Vor Suppenwelle, Pfützen und Tabletts weicht der Bot nicht aus, dem Kellenschlag schon.

## Schaumstoffblaster
- **Name:** Enricos Idee einer Nerf Gun. „Nerf“ ist eine eingetragene Marke, deshalb der neutrale Name, auf Englisch „Foam Blaster“.
- **Unterschied zum Tacker:** Er zielt nicht selbst, sondern über die Laufrichtung. Dafür prallen die Pfeile auf andere Gegner ab.
- **Freischalten:** 500 Gegner in einer Minute nach dem ersten Sieg, zusammen mit dem Ersatzmagazin. Die zuerst geplanten 100 schaffte sogar der zufällige Bot fast immer schon in der ersten Spielminute. Kopien des Kopierers zählen nicht mit. An 500 kommt (gemessen vor Dieb und Kopierer) in der ersten Runde der kluge Bot in 21 von 30 Runden, meist kurz vor 14 Uhr, der zufällige in 4 von 30.
- **Keine Einarbeitungszeit:** Solange er gesperrt ist, sind die Runden wie vorher, es fehlt also nichts, was auszugleichen wäre.
- **Ersatzmagazin:** Tacker und Gummiband bekommen nur auf Stufe 1, 3 und 5 einen Schuss mehr. Auf jeder Stufe wäre der Tag für den zufälligen Bot zu leicht geworden.

Gemessen im Großraumbüro mit allen Waffen, Sachbearbeiter:

| Stand | Bot klug | Bot zufällig |
|---|---|---|
| Vorher | 110 von 200 | 25 von 320 |
| Ersatzmagazin auf jeder Stufe für alle | 104 von 190 | 47 von 320 |
| Eingebaut | 58 von 100 | 19 von 200 |
| Eingebaut, dazu Dieb und Kopierer | 53 von 100 | 8 von 100 |

## Aktenkoffer
- **Bumerang:** Er fliegt zum nächsten Gegner, kehrt um und trifft jeden auf beiden Wegen einmal.
- **Rollkoffer:** zieht Gegner nur auf dem Hinweg mit, also von der Spielfigur weg. Auf dem Rückweg würde er sie ihr vor die Füße bringen. Bosse zieht er nicht.
- **Farbe:** türkis, damit man ihn nicht mit den braunen Aktenkoffern verwechselt, die der Chef wirft.
- **Freischalten:** den Chef im Großraumbüro besiegen, ohne den Krankenschein zu brauchen. Ihn zu besitzen stört nicht. Wer ihn noch nicht gekauft hat, bekommt den Koffer deshalb schon mit dem ersten Sieg.
- **Aktenwagen:** Koffer, Stühle, Klammern, Pfeile und Konfetti werden je Stufe 10 % größer.
- **Stärke:** Mit den ersten Werten (16 Schaden alle 1,5 Sekunden) gewann der Außendienstler nur 25 von 120 Runden, deshalb startet der Koffer jetzt mit 24 Schaden alle 1,05 Sekunden. Noch einmal 15 % mehr Schaden am Anfang brachte kaum etwas (67 von 160).

Gemessen im Großraumbüro mit allen Waffen, Sachbearbeiter:

| Stand | Bot klug | Bot zufällig |
|---|---|---|
| Vorher | 110 von 200 | 15 von 160 |
| Mit Aktenkoffer | 60 von 100 | 18 von 160 |
| dazu Erkältete und Mikromanagerin | 43 von 70 | nicht gemessen |

## Spielfiguren
- **Außendienstler:** trägt fünf Waffen, aber nur drei Ausstattungen (`weapons` und `gear` in `src/data/career.js`, sonst gilt `SLOTS`). Jede Beförderung braucht ihre Ausstattung, er kann also höchstens drei Waffen befördern. Die Beförderungsrunde verlangt von ihm deshalb nur drei. Mit allen Upgrades schaffte der kluge Bot das in 38 von 60 Runden.
- **Fünf Waffen sind nicht zu stark:** Mit vier und vier Plätzen gewann der Außendienstler 38 von 60 normalen Runden, mit fünf und drei nur 76 von 190. Mit Erkälteter und Mikromanagerin waren es danach 35 von 70. Dem klugen Bot fehlt die vierte Ausstattung also mehr, als ihm die fünfte Waffe hilft.
- **Freischalten:** nicht über Geld, sondern über die eigene Startwaffe. Praktikantin, Buchhalterin und Barista kommen dazu, sobald ihre Waffe befördert ist, denn die gibt es von Anfang an. Bei den sieben weiteren muss man mit der beförderten Waffe auch den Tag überstehen, egal in welchem Stockwerk. Muss die Waffe selbst erst freigeschaltet werden, gilt das zuerst, auch wenn sie in der täglichen Schicht schon angeboten wird. Früher gekaufte oder nach alten Aufgaben freigeschaltete Figuren bleiben erhalten.
- **Boni und Mali:** Die angezeigten Werte werden aus `src/data/career.js` berechnet, verglichen mit dem Sachbearbeiter.
- **Erfolge:** „Teamgeist“ verlangt weiterhin nur die ersten vier Figuren, „Betriebsausflug“ alle. Kommt eine Figur dazu, behält ihn, wer ihn schon hat, alle anderen brauchen auch die neue.

Der kluge Bot gewann im Großraumbüro am normalen Tag ohne Shop-Käufe:

| Figur | Gewonnen |
|---|---|
| Hausmeister | 124 von 200 |
| Werkstudent | 49 von 80 |
| Sachbearbeiter | 206 von 360 |
| Gärtnerin | 44 von 80 |
| IT-Kollegin | 41 von 80 |
| Praktikantin | 100 von 200 |
| Barista | 38 von 80 |
| Azubi | 33 von 80 |
| Außendienstler | 76 von 190 |
| Abteilungsleiter | 31 von 80 |
| Buchhalterin | 30 von 80 |

Der Bot mischt nie neu, den Vorteil des Azubis nutzt er also nicht.

**Ausgleich von Hausmeister und Praktikantin:** Vorher gewann der Hausmeister 123 von 160 Runden (150 Leben, 10 % weniger Schaden) und die Praktikantin 95 von 260 (75 Leben, keine zusätzliche Erfahrung). Die Praktikantin liegt absichtlich etwas unter dem Sachbearbeiter, weil ein Mensch ihr Tempo vermutlich besser nutzt als der Bot. Mit Dieb und Kopierer bestätigt sich das: Hausmeister 62 von 100, Praktikantin 53 von 100, Sachbearbeiter 112 von 200. Verworfen:

| Figur | Variante | Gewonnen |
|---|---|---|
| Hausmeister | 120 Leben, weiter 10 % weniger Schaden | 74 von 100 |
| Hausmeister | 120 Leben, kein Schadensbonus | 66 von 100 |
| Praktikantin | 85 Leben, sonst wie vorher | 132 von 300 |
| Praktikantin | 90 Leben, sonst wie vorher | 90 von 200 |
| Praktikantin | 85 Leben, +50 % Sammelweite | 78 von 200 |
| Praktikantin | 85 Leben, +15 % Erfahrung | 114 von 200 |

100 Runden können täuschen: Die Praktikantin mit +60 % Sammelweite gewann 59 von 100, mit +50 % in 200 Runden war davon nichts zu sehen. Knappe Ergebnisse deshalb mit frischen Runden bestätigen.

## Tägliche Schicht
- Ab dem 1. Januar 2027 kommen alle Figuren vor, dazu Schaumstoffblaster, Ersatzmagazin, Aktenkoffer und Aktenwagen. Frühere Tage behalten ihre Figur und ihre Angebote, damit schon gespielte Ergebnisse stimmen. Neue Waffen und Ausstattung bekommen dafür ein Startdatum (`since` in `src/data/weapons.js`). Aus demselben Grund darf sich die Reihenfolge der Figuren in `src/data/career.js` ab dann nicht mehr ändern.
- Figur, Stockwerk, Arbeitstag, Reihenfolge der Ereignisse und Upgrade-Angebote hängen nur vom Datum ab. Gegner erscheinen weiterhin zufällig.
- Ab dem 1. Januar 2027 ist das Großraumbüro an etwa der Hälfte der Tage dran, Serverraum und Kantine an je einem Viertel. Man kann beide dort auch spielen, solange sie sonst noch gesperrt sind.
- Shop-Käufe zählen nicht, dafür sind alle Waffen verfügbar.
- Montags ist „Montag“, am letzten Tag eines Quartals „Quartalsabschluss“.

## Anzeige im Spiel
Waffen und Ausstattung stehen unten links in zwei beschrifteten Gruppen: Waffen eckig und hell, Ausstattung rund und türkis. Beide passen auch auf 360 Pixel Breite nebeneinander, solange es zusammen höchstens acht sind.

- **Seitenleiste bei Auswahl und Pause:** Sie zeigt dieselben Symbole und darunter die Summe aller Boni aus Figur, Shop, Ausstattung und kleinen Boni. Verglichen wird mit dem Sachbearbeiter ohne Einkäufe. Arbeitstag und Ereignisse zählen nicht mit. Unter 1000 Pixel Breite steht sie unter den Karten.
- **Erklärung je Symbol:** beim Überfahren, auf dem Handy beim Antippen. Schaden und Anzahl sind die Werte mit allen aktuellen Boni.
- **Karten beim Levelaufstieg:** Enrico wollte genaue Werte statt „Mehr Schaden“ (26.12.2026). Bis Stufe 5 zeigt die Karte nur, was sich gegenüber der jetzigen Stufe ändert, bei neuen Waffen die Beschreibung und bei der Beförderung beides. Die Werte entstehen in `weaponChanges` aus `s` und `fields` in `src/data/weapons.js`. Prozente gelten für den Wert der Waffe, Boni ändern daran nichts. Verschlechterungen stehen rot dabei, zum Beispiel −7 % Schaden beim zweiten Laserstrahl. Nicht angezeigt wird, dass länger lebende Pflanzen auch entsprechend seltener gesetzt werden.
- **Wirkung der Ausstattung:** steht als Zahl je Stufe in `PASS` unter `gives`. Spiel und Anzeige rechnen mit denselben Werten.

## Grafische Effekte
Enrico wollte mehr „coole“ Effekte, abschaltbar in den Einstellungen (26.12.2026).

- **Stufen:** „Voll“ ist die Vorgabe. „Wenig“ lässt Licht, Leuchten, Druckwelle und Zeitlupe weg und gilt von selbst, wenn das Gerät weniger Bewegung wünscht. „Aus“ sieht aus wie vorher.
- **Nur fürs Auge:** Kein Effekt ändert Regeln, Werte oder Zufall der täglichen Schicht. Die Zeitlupe beim Auftritt eines Bosses verkürzt nur in der Spielschleife (`src/main.js`) die Zeitschritte. Uhr, Ergebnis und der Bot bleiben davon unberührt.
- **Kein Blitzen:** Nichts flackert schnell oder hell über große Flächen. Die Lampen schaukeln beim Bossauftritt langsam aus, aber nur mit Bildschirmwackeln.
- **Zerfallen:** Dinge brechen in Stücke ihrer eigenen Zeichnung, Menschen und Tiere nie. Sie verlieren Papier, Tropfen oder Krümel. Neue Gegner brauchen einen Eintrag in `src/data/debris.js`.
- **Verwechslung vermeiden:** Die Druckwelle ist blass und breit, damit sie niemand für einen Angriff hält.
- **Abendlicht:** Eine kleine, unscharfe Lichtkarte färbt das fertige Bild, Lampen, Bildschirme und Laser hellen sie auf. Sie ersetzt bei „Voll“ die einfache Dämmerung.
- **Leistung:** Ein Bild mit 220 Gegnern dauert ohne Grafikkarte im Büro morgens 26,9 (aus), 26,8 (wenig) und 31,3 Millisekunden (voll), abends 27,8, 27,7 und 37,7. Im Serverraum sind es voll 36,4 und 41,7.

## WebGL
Keine andere Grafik-Engine: Alle Zeichnungen bleiben Canvas 2D. `src/graphics/post.js` schickt das fertige Bild bei „Effekte: voll“ zusätzlich durch die Grafikkarte (26.12.2026).

- **Was dazukommt:** Überstrahlen heller Stellen in der Nähe von Lichtquellen, Verzerrung durch Druckwellen, Hitzeflimmern beim Feueralarm, Bildstörungen um den Hacker, etwas Kontrast und dunklere Ecken.
- **Kein eigener Schalter:** Nach dem Versuch wollte Enrico keinen (26.12.2026), es gehört fest zu „Effekte: voll“.
- **Rückfall:** Ohne WebGL, ohne echte Grafikkarte dafür oder nach einem Fehler bleibt das Bild von Canvas 2D stehen, es liegt fertig darunter.
- **Lesbarkeit:** Figuren und Geschosse dürfen nicht ausbleichen, deshalb kommt an hellen Stellen weniger Leuchten dazu. Bei „weniger Bewegung“ gibt es keine Verzerrungen.
- **Leistung:** auf echten Geräten noch nicht gemessen, die Cloud-Umgebung hat keine Grafikkarte.

## Einstellungen
- **Zugang:** vom Startbildschirm und aus der Pause. Zurück geht es dorthin, wo man herkam, die Runde bleibt angehalten.
- **Eigener Speicherschlüssel** `cubicle-survivors-settings`, getrennt vom Spielstand: Lautstärke und Auflösung passen zum Gerät. Gleicht Steam später Spielstände ab, bleiben sie je Gerät.
- **Auflösung in Prozent** des Fensters (100, 75, 50) statt fester Werte wie 1920 × 1080. So stimmt sie in jedem Fenster und auf dem Handy, und das Bild wird nie verzerrt. Menüs und Anzeigen bleiben scharf. Bei 100 % gilt weiter die Grenze von zwei Bildpunkten je Pixel.
- **Lautstärke:** Musik und Geräusche getrennt in Zehnerschritten, 100 % ist die bisherige Lautstärke. In den Einstellungen läuft die Musik, damit man den Unterschied hört.
- **Bildschirmwackeln:** ohne eigene Wahl aus, wenn das Gerät weniger Bewegung wünscht.
- **Camera, normal or close** (idea confirmed by Enrico on 2026-12-26): normal stays the default. Close enlarges the picture by 30 %, so details are easier to see, but enemies come into view later.
- **The camera changes no rule:** where enemies appear, where chairs bounce and how far thieves run always follows the normal view (`field()` in `src/canvas.js`), only drawing uses `vis()`. Nothing pops up inside the picture, and the setting is allowed in the daily shift, because close brings no advantage. The bot does not look at the picture, so it cannot measure how much harder close is for people. In exchange, chairs bounce slightly outside the close picture.
- **Less zoom in small windows:** at least 235 units stay visible in every direction, because copiers, consultants and phones stop up to 230 away. On a phone close therefore only enlarges by about 20 %.
- **Vollbild wird nicht gespeichert,** weil Browser es nur nach Klick, Tippen oder Taste erlauben. Ein Knopf am Controller zählt dafür nicht unbedingt, dann erscheint ein Hinweis. Wo der Browser kein Vollbild kann, fehlt die Zeile.

## Musik
- **Fünf Stücke je Stockwerk:** im Großraumbüro ruhig und jazzig, im Serverraum elektronisch, in der Kantine Tänze wie Polka, Walzer und Mambo. Das erste Stück im Großraumbüro gefällt Enrico und bleibt Ton für Ton gleich, `tests/check.js` prüft das.
- **Wechsel:** In jeder Runde werden die Stücke neu gemischt (Wunsch von Enrico). Jedes läuft rund anderthalb Minuten bis zum Ende seiner Melodie, an einem Arbeitstag kommen alle fünf dran. Auch in der täglichen Schicht ist die Reihenfolge zufällig, weil Musik nichts am Spiel ändert.
- **Noten statt Audiodateien:** Die Stücke stehen als Noten in `src/data/music.js` und entstehen beim Spielen. So bleibt der Download klein, und beim Boss kann jedes Stück schneller laufen.
- **Lautstärke:** gemessen und angeglichen, die Stücke liegen höchstens etwa 1 LU auseinander. Nach Gehör abgestimmt ist sie noch nicht.

## Feinere Grafik
Zuerst im Großraumbüro, nach dem Vergleich auch in Serverraum und Kantine (26.12.2026).

- **Licht von links oben:** `lit()` in `src/graphics/primitives.js` gibt jeder umrandeten Form eine helle und eine dunkle Kante. Welche Zeichnungen es bekommen, steht am Ende von `art.js`. Feine Linien zeichnet `trace()`. Waffen, Geschosse und Symbole bleiben flächig.
- **Kleinkram am Boden:** `src/graphics/decor.js`, blass und ohne Umriss, damit ihn niemand für Gegner, Erfahrung oder Gefahr hält. Keine Büroklammern, die sind Erfahrung, im Serverraum keine Kabel, die stehen unter Strom, und in der Kantine nichts, was wie Suppe oder Erbsen aussieht. Er ist kein Hindernis und ändert die Karte nicht. Flecken und die Flächen unter den Möbeln entfallen auf gekauften Böden.
- **Schreibtische:** drei Varianten mit gleicher Größe und an denselben Stellen wie vorher, also bleibt die Schwierigkeit gleich.
- **Leistung:** Ein Bild mit 220 Gegnern dauerte ohne Grafikkarte vorher rund 23,5 und nachher 25,6 Millisekunden, in der Kantine 26,1 und 27,5.

## Outfits und Böden
- **Nur fürs Aussehen:** kein Einfluss auf Werte oder Schwierigkeit. Deshalb gelten sie auch in der täglichen Schicht.
- **Preise:** acht Outfits für zusammen 3.700 €, fünf Böden für 2.600 €. Ein Sieg am normalen Tag bringt rund 680 €, die Krone für 1.500 € ist das Ziel für später.
- **Outfits** passen jeder Figur, eines zur Zeit. Hüte ersetzen die eigene Kopfbedeckung der Figur.
- **Böden** werden einmal gekauft und je Stockwerk verlegt.
- **Gefahren bleiben sichtbar:** Böden sind ähnlich hell wie die mitgelieferten, Muster sind blass und ohne Formen, die an Pfützen oder Kabel erinnern.

## Zielvereinbarung
Vor dem Arbeitstag setzt man 100, 250 oder 500 € auf ein Ziel. Wer es schafft und den Tag übersteht, bekommt das Doppelte zurück. So bleibt Geld nützlich, wenn alles gekauft ist.

- **Gilt für einen Tag:** Danach wählt man neu, damit niemand aus Versehen weiter Geld einsetzt.
- **Abbruch und Neuladen:** Der Einsatz wird beim Einstempeln abgebucht und gespeichert. Wer abbricht oder die Seite schließt, verliert ihn, sonst ließe sich jede schlechte Runde retten.
- **Überstunden:** Abgerechnet wird beim Sieg über den letzten Boss. Danach kann nichts mehr schiefgehen.
- **Tägliche Schicht:** ohne Zielvereinbarung, weil sie für alle gleich ist. Eine schon gewählte bleibt für den nächsten normalen Tag stehen.
- **Kein Ziel „ohne Heilung“:** Butterbrote sammelt man beim Laufen aus Versehen ein, das wäre ärgerlich statt schwer.

So oft schaffte der kluge Bot Ziel und Tag, gemessen mit dem Sachbearbeiter am normalen Tag im Großraumbüro mit allen Waffen. Neue Upgrades verschieben die rechte Spalte nach oben, dann `limit` in `src/data/goals.js` prüfen. Ab 50 % lohnt sich der Einsatz im Schnitt:

| Ziel | Ohne Upgrades | Alle Upgrades |
|---|---|---|
| Höchstens 2 Waffen | 14 von 60 | 43 von 60 |
| Höchstens eine Ausstattung | 1 von 60 | 28 von 60 |
| Nie unter 70 % Leben | 7 von 60 | 43 von 60 |
| Letzter Boss vor 17:45 Uhr | 14 von 60 | 40 von 60 |
| 4 Waffen befördern | 22 von 60 | 27 von 60 |

Die Spalte „Ohne Upgrades“ stammt bis auf „Nie unter 70 % Leben“ aus der Zeit vor dem Streichen, das alle Runden etwas leichter macht. Die rechte Spalte gilt mit den zehn Stufen, außer bei „Nie unter 70 % Leben“ aber noch der schwächeren Thermoskanne (dort waren es damit 33 von 60). Vorher waren es 42, 31, 46, 38 und 35 von 60, die Grenzen bleiben. Mit den acht neueren Upgrades wurden zwei Ziele strenger: Höchstens 2 Ausstattungen gelangen in 55 von 60 Runden, nie unter 50 % Leben in 53 von 60. Verworfen: höchstens eine Waffe (8 von 60 mit den ersten sechs Upgrades). Nachmessen mit `node tests/simulation.js --goal weapons --upgrades all`.

## Controller
- **Belegung:** linker Stick oder Steuerkreuz zum Laufen und Auswählen, A nimmt, B geht zurück, Start macht Pause, LB und RB wechseln den Bereich im Personalbüro, der rechte Stick scrollt, Back schaltet den Ton. Namen wie bei Xbox, auf anderen Controllern zählt die Lage der Knöpfe.
- **Auswahl nach Lage:** Der nächste Knopf in der gedrückten Richtung wird aus seiner Position auf dem Bildschirm bestimmt. Neue Bildschirme und Knöpfe funktionieren deshalb ohne eigene Liste. Lange Abschnitte ohne benutzbare Knöpfe werden durchgescrollt.
- **A beim Spielen:** löst die Ausweichrolle aus, siehe [Ausweichrolle](#ausweichrolle).
- **Kein Verrutschen beim Levelaufstieg:** Wer noch läuft, verschiebt die Auswahl erst, nachdem der Stick einmal losgelassen wurde.
- **Verbindung weg:** Das Spiel macht Pause.
- **Nur Controller mit Standardbelegung,** weil bei anderen die Knöpfe an unbekannten Stellen liegen.

## Sprache
Ohne gespeicherte Wahl startet das Spiel auf Deutsch, die Browsersprache spielt keine Rolle. Die tägliche Schicht ist in beiden Sprachen gleich.

## Changelog im Spiel
„Was ist neu?“ auf dem Startbildschirm zeigt alle Versionen, in denen sich für Spieler etwas geändert hat. Die englischen Texte kommen unverändert aus `CHANGELOG.md`, die deutschen aus `CHANGELOG.de.md`. So gibt es keine dritte Fassung zu pflegen, und eine vergessene Übersetzung fällt in `tests/check.js` auf.

## Installierbare App
- Die Seite kommt zuerst aus dem Netz, damit neue Versionen sofort ankommen. Die gespeicherte Kopie springt nur ohne Netz ein oder wenn es länger als vier Sekunden braucht.
- **Hinweis auf eine neue Version:** Ein offenes Spiel sieht alle fünf Minuten und bei jeder Rückkehr nach. Gibt es eine neue Version, steht oben „Neue Version verfügbar“ mit dem Knopf „Neu laden“. Von selbst lädt es nicht mehr neu.
- Während der Runde und in der Pause fehlt der Hinweis, weil Neuladen die Runde und den Einsatz der Zielvereinbarung kosten würde. Er erscheint, sobald sie vorbei ist.
- Die Schriften liegen im Build statt bei Google Fonts, damit sie auch ohne Netz da sind.

## Tests und Veröffentlichung
- Veröffentlicht wird nur, wenn alle Prüfungen bestanden sind, und zwar genau der geprüfte Build.
- Wenige Browser-Tests mit Playwright prüfen, was `tests/check.js` mit seinen Attrappen nicht sehen kann: Start, Bedienung, Speicher, Platz für Texte und die installierte App.
- **Lesbare Texte:** mindestens 12 Pixel und Kontrast 4,5 zu 1 (WCAG AA), für große Schrift und gesperrte Knöpfe 3 zu 1. Text, der auf die Spielfläche gezeichnet wird, sehen die Tests nicht.
- **Keine Screenshot-Vergleiche:** Sie schlagen bei jeder kleinen Grafikänderung an.
- **Keine ganzen Arbeitstage im Browser:** Die spielt der Bot in Node viel schneller.
- **Laufzeit der CI:** Spielregeln und Browser-Tests laufen in zwei Jobs gleichzeitig, veröffentlicht wird erst nach beiden. Mehr als zwei Browser-Tests gleichzeitig bringen auf den Rechnern von GitHub nichts, gemessen je zweimal: 22 bis 23 s mit zwei, 20 bis 26 s mit drei und 22 bis 26 s mit vier.
- Getestet wird nur mit Chromium. Playwright ist auf Version 1.63.0 festgelegt, weil dazu der Browser passt, der in Claudes Arbeitsumgebung installiert ist.

## Name
Das Spiel heißt „Feierabend: Cubicle Survivors“, in beiden Sprachen gleich. Zuerst hieß es nur „Feierabend“, danach nur „Cubicle Survivors“. Der zweite Teil macht Thema und Genre auch auf Englisch sofort klar, und eine Websuche fand kein gleichnamiges Spiel. Eine Markenprüfung gab es nicht.

- **Schon vergeben:** „Clocking Out“, „Survive Till Five“ und „Office Survivors“
- **Verworfen:** „Quitting Time“, „Dead by Five“, „Staplegeddon“ und „Overtime Survivors“
- **Möglicher Untertitel:** „Make It to Five“
