# Phase 001: Kantine

Die Kantine wird das dritte Stockwerk. Man rutscht auf Suppenpfützen, weicht rollenden Tabletts aus und trifft um 17 Uhr auf die Kantinenchefin.

## Offene Entscheidungen
Solange Enrico nicht entschieden hat, gilt die Empfehlung als Annahme.

| Frage | Empfehlung | Alternativen |
|---|---|---|
| Wodurch wird sie freigeschaltet? | Sieg im Serverraum | Sieg im Großraumbüro, also zusammen mit dem Serverraum, oder Sieg am „Montag“ |
| Wie schwer ist sie, und was zahlt sie? | etwas schwerer als der Serverraum, 50 % mehr Gehalt | so schwer wie der Serverraum mit 25 % mehr, oder zwischen Büro und Serverraum mit 15 % mehr |
| Was ist außer der Kantinenchefin neu? | zwei eigene Bosse um 12 und 15 Uhr und zwei eigene Gegner | nur die Bosse, oder vorerst nur die Kantinenchefin |

**Siege im Serverraum** speichert das Spiel bisher nicht. Bei der Empfehlung muss also auch dort noch einmal gewinnen, wer es schon geschafft hat. Deshalb kommt der Erfolg dafür gleich mit dem ersten Pull Request.

## Fest eingeplant
- **Tägliche Schicht:** Die Kantine kommt ab einem festen Datum nach ihrer Fertigstellung vor. Frühere Tage behalten ihr Stockwerk. Danach ist das Großraumbüro an etwa der Hälfte der Tage dran, Serverraum und Kantine an je einem Viertel. Dafür wird dieselbe Zufallszahl neu aufgeteilt und keine zusätzliche gezogen, sonst änderten sich andere Werte des Tages. Wie der Serverraum ist die Kantine dort auch spielbar, wenn sie noch gesperrt ist.
- **Büro bleibt gleich:** Tagesablauf und Werte der anderen Stockwerke ändern sich nicht.
- **Erfolge für das Großraumbüro** wie „Teamgeist“ und „Betriebsausflug“ zählen weiterhin nur dort. Die Rundmail schaltet man weiterhin über das Meeting frei, also nicht in der Kantine, falls diese eigene Bosse bekommt.

## Umgebung
Alles hier trifft auch Gegner, damit man die Umgebung für sich nutzen kann, so wie die Kabel im Serverraum.

- **Möbel:** lange Esstische in Reihen mit breiten Gängen, dazu Tablettwagen und einzelne Pflanzen. Heller Fliesenboden, damit sie sich von beiden anderen Stockwerken abhebt.
- **Suppenpfützen:** Wer hineinläuft, rutscht in seiner Richtung weiter und kann kaum lenken, nimmt aber keinen Schaden. Gegner rutschen ebenfalls. Sie müssen anders aussehen als die Kaffeepfützen des Spielers, die Gegnern schaden.
- **Rollende Tabletts:** Sie fahren auf festen, am Boden markierten Bahnen zwischen den Tischen. Ein Klappern und ein Blinken kündigen sie an. Sie schaden dem Spieler und Gegnern und schieben beide weg.
- **Handy:** Rutschen mit Touch fühlt sich anders an als mit Tasten. Das wird in beiden Bedienungen ausprobiert, bevor die Stärke feststeht.

## Kantinenchefin (17 Uhr)
Sie steht an der Stelle des Chefs, ein Sieg über sie beendet den Tag. Kennung im Code: `cook`.

- **Kellenschlag:** Ein Kreis am Boden zeigt, wo die Kelle einschlägt. Danach bleibt dort eine Suppenpfütze.
- **Suppenwelle:** Ein Ring läuft von ihr nach außen, mit Lücken zum Durchschlüpfen. Er lässt einige Pfützen zurück.
- **Leben:** Startwert zwischen Zwangs-Update (18.000) und Chef (20.000), danach nach Messung.

## Weitere Bosse und Gegner
Umfang je nach Entscheidung.

| Wer | Wann | Verhalten |
|---|---|---|
| Spülmaschine | 12 Uhr statt Drucker | wirft Teller im Fächer, stößt danach Dampf im Kreis aus und hinterlässt eine Pfütze |
| Warteschlange | 15 Uhr statt Meeting | eine Kette hungriger Kollegen, die sich wie eine Schlange bewegt und den Spieler einkreist, mit jedem Treffer am Ende wird sie kürzer |
| Erbse | ab 9 Uhr statt eines Teils der Haftnotizen | gleiche Werte wie die Haftnotiz, wie die Fehlermeldung im Serverraum |
| Suppenterrine | ab 11 Uhr statt eines Teils der Ordner | hinterlässt eine Suppenpfütze, wenn sie zerbricht |

Eigene Gegner ersetzen vorhandene, statt dazuzukommen.

## Schwierigkeit
- **Zielwert:** Der Serverraum bekommt gerade eigene Bosse, sein alter Messwert (8 von 24) gilt danach nicht mehr. Er wird vor dem Ausgleich mit 200 Runden neu gemessen. Bei der Empfehlung soll der kluge Bot in der Kantine etwa 5 bis 10 Prozentpunkte seltener gewinnen.
- **Bot:** Er sieht weder Kabel noch Tabletts oder Pfützen. Er schneidet also schlechter ab als ein Mensch, was beim Vergleich zählt. Den letzten Eindruck muss Enrico im Spiel geben.
- **Gegenprobe:** Großraumbüro und Serverraum werden nach jedem Pull Request nachgemessen, der gemeinsamen Code ändert.

## Pull Requests
Jeder Stand auf `main` geht sofort live. Deshalb ist die Kantine erst wählbar, wenn man einen ganzen Tag darin spielen kann.

1. **Stockwerke als Daten:** Bosse, Endboss, Boden, Umgebung, Bedingung zum Freischalten und Texte kommen je Stockwerk aus `PLACES` und `src/lang/`. Bisher fragt der Code an mehreren Stellen direkt nach `server`, etwa in `save.js`, `result.js`, `screens.js`, `render.js` und `schedule.js`. Dazu der Erfolg für den Sieg im Serverraum. Sonst ändert sich im Spiel nichts.
2. **Kantine spielbar:** Umgebung, Kantinenchefin, Auswahl im Personalbüro, Ton und Texte in beiden Sprachen. Um 12 und 15 Uhr kommen vorerst Drucker und Meeting.
3. **Eigene Bosse:** Spülmaschine und Warteschlange, danach erste Messung.
4. **Eigene Gegner und Abschluss:** Erbse und Suppenterrine, Ausgleich nach Zielwert, Startdatum für die tägliche Schicht. Messwerte wandern nach [decisions.md](decisions.md).

**Reihenfolge mit anderen Arbeiten:** Pull Request 1 beginnt, sobald „Serverschrank und Hacker“ gemergt ist, weil dort dieselben Stellen für die Bosse entstehen. Ausgeglichen wird erst, wenn auch Figuren, Büroklammer-Dieb, Kopierer und Schaumstoffblaster gemergt sind.

## Prüfungen
- **`tests/check.js`:**
  - Freischalten und Laden alter Spielstände
  - unveränderte tägliche Schichten vor dem Startdatum
  - Rutschen, und Tabletts, die Spieler und Gegner treffen
  - Sieg über die Kantinenchefin
  - Bosse im Fortschrittsbalken
  - ein ganzer Tag mit dem Bot
- **`tests/simulation.js`:** `--place canteen` ergänzen.
- **Browser:** Stockwerkauswahl mit drei Einträgen in Desktop- und Handygröße.
