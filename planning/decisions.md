# Entscheidungen

Getroffene Entscheidungen und Messwerte zur Schwierigkeit. Offene Ideen stehen in [backlog.md](backlog.md).

## Genre und Thema
Ein Survivors-Spiel, weil es im Browser ohne Server läuft, mit Tastatur und Touch funktioniert und sich gut erweitern lässt. Beim Thema hat sich der Büro-Albtraum gegen eine Tiefsee-Variante durchgesetzt.

## Schwierigkeit
Der normale Tag im Großraumbüro soll so schwer bleiben, wie er ist. Nach jeder Änderung an Gegnern, Waffen oder Ereignissen wird mit dem Bot nachgemessen. Neue Waffen werden an die Stärke der vorhandenen angeglichen.

Richtwerte ohne Shop-Käufe, mit allen freigeschalteten Waffen:

| Ort | Bot | Gewonnen |
|---|---|---|
| Großraumbüro | klug | 50 von 80 |
| Großraumbüro | zufällig | 8 von 80 |

Frühere Messungen mit dem klugen Bot lagen zwischen gut 50 und knapp 70 %, solche Schwankungen sind also normal. Mit einigen Shop-Käufen gewann er am Montag und am Quartalsabschluss je 5 von 9 Runden. Der Serverraum darf spürbar schwerer sein: Dort gewann der Bot 8 von 24 Runden, er weicht den Kabeln aber nicht aus.

## Waffen freischalten
- **Von Anfang an:** Tacker, Kaffeetassen, Locher und Verschütteter Kaffee, genau genug für die vier Waffenplätze. Noch weniger würde die ersten Runden alle gleich aussehen lassen.
- **Bürostuhl:** 300 Gegner in einer Runde erledigen. **Rundmail:** das Meeting besiegen. Turnschuhe und Magnet gibt es trotzdem von Anfang an, weil sie auch ohne die Waffe nützen.
- **Alte Spielstände:** Wer vor dieser Änderung schon gespielt hat, behält beide Waffen.
- **Einarbeitungszeit:** Solange Bürostuhl oder Rundmail gesperrt ist, halten Gegner je gesperrter Waffe 20 % weniger aus, außer in der täglichen Schicht. So bleiben die vier Startwaffen und das spätere Spiel unverändert. Die Stärke steht als `TRAINING` in `src/data/days.js`.

Gemessen an der ersten Runde, also ohne Käufe und ohne Erfolge (`--weapons start`):

| Erste Runde | Bot klug | Bot zufällig |
|---|---|---|
| Vorher, Bürostuhl und Rundmail sofort dabei | 106 von 240 | 42 von 240 |
| Gesperrt, ohne Einarbeitungszeit | 32 von 120 | 4 von 120 |
| Gesperrt, 12 % je Waffe | 48 von 120 | 11 von 120 |
| Gesperrt, 20 % je Waffe | 51 von 120 | 13 von 120 |
| Gesperrt, 25 % je Waffe | 53 von 120 | 12 von 120 |

## Spielfiguren
- **Freischalten:** nicht über Geld, sondern über die eigene Startwaffe. Praktikantin, Hausmeister und IT-Kollegin kommen dazu, sobald ihre Waffe befördert ist. Bei den fünf weiteren muss man mit der beförderten Waffe auch den Tag überstehen, egal in welchem Stockwerk. Muss die Waffe selbst erst freigeschaltet werden, gilt das zuerst, auch wenn sie in der täglichen Schicht schon angeboten wird. Früher gekaufte Figuren bleiben erhalten.
- **Boni und Mali:** Die angezeigten Werte werden aus `src/data/career.js` berechnet, verglichen mit dem Sachbearbeiter.
- **Erfolge:** „Teamgeist“ verlangt weiterhin nur die ersten vier Figuren, „Betriebsausflug“ alle neun.

Der kluge Bot gewann im Großraumbüro am normalen Tag ohne Shop-Käufe:

| Figur | Gewonnen |
|---|---|
| Hausmeister | 124 von 200 |
| Sachbearbeiter | 206 von 360 |
| Gärtnerin | 44 von 80 |
| IT-Kollegin | 41 von 80 |
| Praktikantin | 100 von 200 |
| Barista | 38 von 80 |
| Azubi | 33 von 80 |
| Abteilungsleiter | 31 von 80 |
| Buchhalterin | 30 von 80 |

Der Bot mischt nie neu, den Vorteil des Azubis nutzt er also nicht.

**Ausgleich von Hausmeister und Praktikantin:** Vorher gewann der Hausmeister 123 von 160 Runden (150 Leben, 10 % weniger Schaden) und die Praktikantin 95 von 260 (75 Leben, keine zusätzliche Erfahrung). Die Praktikantin liegt absichtlich etwas unter dem Sachbearbeiter, weil ein Mensch ihr Tempo vermutlich besser nutzt als der Bot. Verworfen:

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
- Ab dem 1. Januar 2027 kommen alle neun Figuren vor. Frühere Tage behalten ihre Figur, damit schon gespielte Ergebnisse stimmen.
- Figur, Stockwerk, Arbeitstag, Reihenfolge der Ereignisse und Upgrade-Angebote hängen nur vom Datum ab. Gegner erscheinen weiterhin zufällig.
- Shop-Käufe zählen nicht, dafür sind alle Waffen verfügbar.
- Montags ist „Montag“, am letzten Tag eines Quartals „Quartalsabschluss“.

## Sprache
Ohne gespeicherte Wahl startet das Spiel auf Deutsch, die Browsersprache spielt keine Rolle. Die tägliche Schicht ist in beiden Sprachen gleich.

## Installierbare App
- Die Seite kommt zuerst aus dem Netz, damit neue Versionen sofort ankommen. Die gespeicherte Kopie springt nur ohne Netz ein oder wenn es länger als vier Sekunden braucht.
- Bleibt die App im Hintergrund offen, lädt sie eine neue Version bei der Rückkehr, aber nur auf dem Startbildschirm und nie während einer Runde.
- Die Schriften liegen im Build statt bei Google Fonts, damit sie auch ohne Netz da sind.

## Tests und Veröffentlichung
- Veröffentlicht wird nur, wenn alle Prüfungen bestanden sind, und zwar genau der geprüfte Build.
- Wenige Browser-Tests mit Playwright prüfen, was `tests/check.js` mit seinen Attrappen nicht sehen kann: Start, Bedienung, Speicher, Platz für Texte und die installierte App.
- **Lesbare Texte:** mindestens 12 Pixel und Kontrast 4,5 zu 1 (WCAG AA), für große Schrift und gesperrte Knöpfe 3 zu 1. Text, der auf die Spielfläche gezeichnet wird, sehen die Tests nicht.
- **Keine Screenshot-Vergleiche:** Sie schlagen bei jeder kleinen Grafikänderung an.
- **Keine ganzen Arbeitstage im Browser:** Die spielt der Bot in Node viel schneller.
- Getestet wird nur mit Chromium. Playwright ist auf Version 1.63.0 festgelegt, weil dazu der Browser passt, der in Claudes Arbeitsumgebung installiert ist.

## Name
Das Spiel heißt „Feierabend: Cubicle Survivors“, in beiden Sprachen gleich. Zuerst hieß es nur „Feierabend“, danach nur „Cubicle Survivors“. Der zweite Teil macht Thema und Genre auch auf Englisch sofort klar, und eine Websuche fand kein gleichnamiges Spiel. Eine Markenprüfung gab es nicht.

- **Schon vergeben:** „Clocking Out“, „Survive Till Five“ und „Office Survivors“
- **Verworfen:** „Quitting Time“, „Dead by Five“, „Staplegeddon“ und „Overtime Survivors“
- **Möglicher Untertitel:** „Make It to Five“
