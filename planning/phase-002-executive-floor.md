# Phase 002: Chefetage

**Stand:** geplant. Dass die Chefetage kommt, hat Enrico am 26.12.2026 entschieden. Gegner, Bosse und Zahlen unten sind Vorschläge von Claude, solange nichts anderes dabeisteht.

Die Chefetage wird das vierte Stockwerk. Man läuft über Teppich und Marmor, lässt sich von Drehtüren herumwirbeln und trifft um 17 Uhr auf den Vorstand: drei Gegner, die sich gegenseitig schützen.

## Eckdaten
- **Freischalten:** durch einen Sieg in der Kantine. Den Erfolg dafür („Aufgegessen“) gibt es schon, frühere Siege zählen also.
- **Gehalt:** 75 % mehr als im Großraumbüro. Bisher waren es je Stockwerk 25 Prozentpunkte mehr.
- **Erfolg:** Ein Sieg bringt 350 €, in der Kantine sind es 300 €.
- **Kennung im Code:** `executive`

## Umgebung
Wie in den anderen Stockwerken wirkt alles auch auf Gegner.

- **Aussehen:** dunkelroter Teppich, dazwischen breite Bahnen aus hellem Marmor. Als Möbel lange Konferenztische aus dunklem Holz, Ledersessel, Säulen und Pflanzen in goldenen Kübeln.
- **Marmor:** frisch poliert. Spielfigur und Gegner sind darauf schneller, lenken aber normal. So bleibt er anders als die Suppe in der Kantine.
- **Drehtüren:** Sie stehen auf dem Marmor und drehen sich langsam. Wer hineinläuft, wird eine halbe Drehung mitgenommen und auf der anderen Seite hinausgeschoben. Die Spielfigur nimmt dabei keinen Schaden, Gegner fliegen heraus und nehmen etwas Schaden. Fliegende Gegner und Bosse bleiben unberührt.

## Vorstand (17 Uhr)
Der Chef im Großraumbüro ist ein Einzelner, der losstürmt und mit Aktenkoffern wirft. Der Vorstand stürmt nie, sondern arbeitet zusammen.

- **Schutz:** Immer eines der drei Mitglieder hat das Wort. Es greift an und nimmt vollen Schaden. Die beiden anderen schützt so lange ein goldener Schirm, durch den nur ein Viertel des Schadens kommt. Alle 7 Sekunden wechselt das Wort. Linien zwischen den dreien und eine Sprechblase zeigen, wer dran ist.
- **Weniger werden:** Ist eines besiegt, wechseln sich die beiden anderen schneller ab. Das letzte hat keinen Schutz mehr, greift dafür öfter an.
- **Sieg:** Der Tag ist gewonnen, wenn alle drei besiegt sind. Der Balken oben zeigt das Leben von allen zusammen.
- **Leben:** je 6.000, zusammen 18.000. Durch den Schutz dauert der Kampf länger als bei anderen Bossen mit gleich viel Leben. Angepasst wird in vollen Tausendern.

| Mitglied | Kennung | Angriff |
|---|---|---|
| Vorstandsvorsitzende | `ceo` | **Aktienkurs:** Eine Zickzacklinie erscheint am Boden, nach einer Sekunde schlägt der Kurs entlang der Linie ein |
| Finanzvorstand | `cfo` | **Rotstift:** Streicht nacheinander drei gerade, vorher angezeigte Bahnen durch und wirft Münzen im Fächer |
| Personalvorständin | `chro` | **Umstrukturierung:** Alle drei tauschen nach einer Ankündigung die Plätze, danach fliegen Kündigungen im Kreis |

## Bosse um 12 und 15 Uhr
| Wer | Wann | Verhalten |
|---|---|---|
| Aktenvernichter (`shredder`) | 12 Uhr statt Drucker, 1.000 Leben | wirft Papierstreifen und bleibt dann stehen und saugt: Spielfigur, Gegner und liegende Erfahrung zieht es zu ihm hin. Gegner, die hineingeraten, zerfallen. Erfahrung wirft er danach vollständig wieder aus |
| Aufsichtsrat im Golfwagen (`golfcart`) | 15 Uhr statt Meeting, 4.000 Leben | fährt weite Bögen durch den Raum und überfährt dabei auch Gegner. Zum Abschlag hält er an und schlägt Golfbälle, die einmal vom Bildrand abprallen |

Sie zählen wie in den anderen Stockwerken für die Erfolge von Drucker und Meeting.

## Gegner
Jeder normale Gegner bekommt einen Vertreter mit gleichen Werten und gleichem Verhalten (Vorgabe von Enrico). Berater, Quasselkollege, Mikromanagerin und erkältete Kollegin kommen auch hier vor.

| Im Büro | In der Chefetage | Kennung |
|---|---|---|
| Haftnotiz | Visitenkarte | `card` |
| E-Mail | Papierflieger aus einer Aktie | `share` |
| Ordner | Tresor | `safe` |
| Telefon | Konferenzspinne, das Telefon für den Besprechungstisch, hier mit Beinen | `spider` |
| Kalender | Organigramm, zerfällt in Kästchen | `orgchart`, `orgbox` |
| Tabelle | Präsentation, schießt Aufzählungspunkte | `slides` |
| Büroklammer-Dieb | Sparschwein | `piggybank` |
| Kopierer | Unterschriftenautomat | `autopen` |

## Schwierigkeit
- **Zielwert:** Der kluge Bot gewann in der Kantine zuletzt 83 von 160 Runden (52 %). In der Chefetage soll er ohne Käufe 5 bis 10 Prozentpunkte seltener gewinnen, also in 42 bis 47 %. Vor dem Ausgleich wird die Kantine noch einmal gemessen.
- **Voll ausgebaute Spielstände:** Mit allen Upgrades gewann der Bot am Quartalsabschluss im Serverraum 56 von 60 Runden. Das wird hier auch gemessen. Der Zielwert ohne Käufe geht vor. Bleibt es mit allen Upgrades zu leicht, entscheidet Enrico, ob es dafür etwas Eigenes gibt.
- **Bot:** Er muss die Bahnen und den Kurs am Boden sehen, sonst ist der Vergleich mit der Kantine verzerrt. Drehtüren und Sog sieht er vorerst nicht.
- **Gegenprobe:** Wo sich gemeinsamer Code ändert, werden die anderen Stockwerke nachgemessen.

## Tägliche Schicht
Die Chefetage kommt ab einem festen Datum dazu, frühestens am 1. Januar 2027 und nie an einem schon gespielten Tag. Das Datum steht erst mit dem letzten Pull Request fest. Danach ist das Großraumbüro an etwa 40 % der Tage dran, die drei anderen an je 20 %. Verteilt wird wieder dieselbe Zufallszahl. Spielbar ist sie dort auch, wenn sie sonst noch gesperrt ist.

## Pull Requests
Jeder Stand auf `main` geht sofort live. Deshalb ist die Chefetage erst wählbar, wenn man einen ganzen Tag darin spielen kann.

1. **Chefetage spielbar:** Umgebung, Vorstand, Auswahl im Personalbüro, Titelbild, fünf Musikstücke, Texte in beiden Sprachen und der Erfolg. Um 12 und 15 Uhr kommen vorerst Drucker und Meeting, dazu die Gegner aus dem Büro. Erste Messung.
2. **Eigene Bosse:** Aktenvernichter und Golfwagen, danach zweite Messung.
3. **Eigene Gegner:** die acht Vertreter aus der Tabelle.
4. **Abschluss:** Ausgleich nach Zielwert, Startdatum für die tägliche Schicht. Messwerte wandern nach [decisions.md](decisions.md).

## Prüfungen
- **`tests/check.js`:**
  - Freischalten, auch mit einem früheren Sieg in der Kantine
  - unveränderte tägliche Schichten vor dem Startdatum
  - Marmor und Drehtüren mit Spielfigur und Gegnern
  - Schutz im Vorstand: Wechsel, ein Viertel Schaden, kein Schutz für das letzte Mitglied
  - Sieg erst nach allen dreien, auch wenn zwei gleichzeitig fallen
  - Aktenvernichter gibt eingesaugte Erfahrung vollständig zurück
  - ein ganzer Tag mit dem Bot
- **`tests/simulation.js`:** `--place executive` ergänzen.
- **Browser:** Stockwerkauswahl mit vier Einträgen in Desktop- und Handygröße.
