# Phase 001: Kantine

Die Kantine wird das dritte Stockwerk. Man rutscht auf Suppenpfützen, weicht rollenden Tabletts aus und trifft um 17 Uhr auf die Kantinenchefin.

## Entscheidungen
- **Freischalten:** durch einen Sieg im Serverraum (Enrico, 25.12.2026). Dafür gibt es seit dem ersten Pull Request den Erfolg „Update verschoben“. Frühere Siege dort hat das Spiel nicht gespeichert, sie müssen also wiederholt werden.
- **Schwierigkeit und Gehalt:** etwas schwerer als der Serverraum, 50 % mehr Gehalt als im Großraumbüro (Enrico, 25.12.2026).
- **Umfang:** neben der Kantinenchefin zwei eigene Bosse um 12 und 15 Uhr und ursprünglich zwei eigene Gegner, inzwischen acht (Enrico, 25.12.2026).

## Fest eingeplant
- **Tägliche Schicht:** Die Kantine kommt ab einem festen Datum nach ihrer Fertigstellung vor. Frühere Tage behalten ihr Stockwerk. Danach ist das Großraumbüro an etwa der Hälfte der Tage dran, Serverraum und Kantine an je einem Viertel. Dafür wird dieselbe Zufallszahl neu aufgeteilt und keine zusätzliche gezogen, sonst änderten sich andere Werte des Tages. Wie der Serverraum ist die Kantine dort auch spielbar, wenn sie noch gesperrt ist.
- **Büro bleibt gleich:** Tagesablauf und Werte der anderen Stockwerke ändern sich nicht.
- **Erfolge für das Großraumbüro** wie „Teamgeist“ und „Betriebsausflug“ zählen weiterhin nur dort. Die Rundmail schaltet man weiterhin über das Meeting frei, also nicht in der Kantine.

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
- **Klöße:** Als dritter Angriff fliegen Klöße im Kreis und gefächert auf die Spielfigur.
- **Leben:** 17.500, nach Messung etwas weniger als das Zwangs-Update (18.000).

## Weitere Bosse und Gegner
| Wer | Wann | Verhalten |
|---|---|---|
| Spülmaschine | 12 Uhr statt Drucker | wirft Teller im Fächer und im Kreis, bleibt dann stehen und stößt nach einer Ankündigung Dampf aus, der Pfützen hinterlässt |
| Warteschlange | 15 Uhr statt Meeting | eine Kette hungriger Kollegen, die sich wie eine Schlange bewegt und den Spieler einkreist, vorprescht und Teller wirft. Schaden an den Gästen geht zum Teil an den Kopf, je weniger Leben, desto kürzer |
| Erbse | ab 9 Uhr statt eines Teils der Haftnotizen | gleiche Werte wie die Haftnotiz, wie die Fehlermeldung im Serverraum |
| Suppenterrine | ab 11 Uhr statt eines Teils der Ordner | hinterlässt eine Suppenpfütze, wenn sie zerbricht |

Eigene Gegner ersetzen vorhandene, statt dazuzukommen. Enrico möchte in jedem Stockwerk eigene (25.12.2026), deshalb bekommt jeder normale Gegner in der Kantine einen Vertreter. Werte und Verhalten bleiben wie beim Original, nur die Suppenterrine hinterlässt zusätzlich eine Pfütze. Berater und Quasselstrippe sind Kollegen und kommen überall vor.

| Im Büro | In der Kantine |
|---|---|
| Haftnotiz | Erbse |
| E-Mail | Fliege |
| Ordner | Suppenterrine |
| Telefon | Mikrowelle |
| Kalender | Torte, zerfällt in Stücke |
| Tabelle | Speiseplan |
| Büroklammer-Dieb | Besteckdieb |
| Kopierer | Waffeleisen |

Sie erben vom Original wie die Gegner im Serverraum, siehe „Gegner im Serverraum“ in [decisions.md](decisions.md).

## Schwierigkeit
- **Zielwert:** Der Serverraum hat inzwischen eigene Bosse, sein alter Messwert (8 von 24) gilt danach nicht mehr. Mit ihnen gewann der kluge Bot 108 von 200 Runden. In der Kantine soll er etwa 5 bis 10 Prozentpunkte seltener gewinnen, also in 44 bis 49 % der Runden. Vor dem Ausgleich wird der Serverraum noch einmal gemessen.
- **Bot:** Er weicht dem Kellenschlag aus, sieht aber weder Kabel noch Tabletts, Pfützen oder die Suppenwelle. Er schneidet also schlechter ab als ein Mensch, was beim Vergleich zählt. Den letzten Eindruck muss Enrico im Spiel geben.
- **Gegenprobe:** Großraumbüro und Serverraum werden nach jedem Pull Request nachgemessen, der gemeinsamen Code ändert.

## Pull Requests
Jeder Stand auf `main` geht sofort live. Deshalb ist die Kantine erst wählbar, wenn man einen ganzen Tag darin spielen kann.

1. **Stockwerke als Daten:** Bosse, Endboss, Boden, Umgebung, Bedingung zum Freischalten und Texte kommen je Stockwerk aus `PLACES` und `src/lang/`. Möbel und Boden stehen in `LAYOUTS` (`map.js`) und `FLOORS` (`render.js`). Dazu der Erfolg „Update verschoben“ für den Sieg im Serverraum. Sonst ändert sich im Spiel nichts.
2. **Kantine spielbar:** Umgebung, Kantinenchefin, Auswahl im Personalbüro, Ton und Texte in beiden Sprachen. Um 12 und 15 Uhr kommen vorerst Drucker und Meeting.
3. **Eigene Bosse:** Spülmaschine und Warteschlange, danach erste Messung.
4. **Eigene Gegner:** die acht Vertreter aus der Tabelle oben, danach zweite Messung.
5. **Abschluss:** Ausgleich nach Zielwert, Startdatum für die tägliche Schicht. Messwerte wandern nach [decisions.md](decisions.md).

**Reihenfolge mit anderen Arbeiten:** Pull Request 1 beginnt, sobald „Serverschrank und Hacker“ gemergt ist, weil dort dieselben Stellen für die Bosse entstehen (erledigt). Ausgeglichen wird erst, wenn auch Figuren, Büroklammer-Dieb, Kopierer und Schaumstoffblaster gemergt sind.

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
