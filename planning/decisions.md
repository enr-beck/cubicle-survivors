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

## Spielfiguren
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

## Name
Das Spiel heißt „Feierabend: Cubicle Survivors“, in beiden Sprachen gleich. Zuerst hieß es nur „Feierabend“, danach nur „Cubicle Survivors“. Der zweite Teil macht Thema und Genre auch auf Englisch sofort klar, und eine Websuche fand kein gleichnamiges Spiel. Eine Markenprüfung gab es nicht.

- **Schon vergeben:** „Clocking Out“, „Survive Till Five“ und „Office Survivors“
- **Verworfen:** „Quitting Time“, „Dead by Five“, „Staplegeddon“ und „Overtime Survivors“
- **Möglicher Untertitel:** „Make It to Five“
