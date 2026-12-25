# Backlog

Offene Ideen und was noch zu prüfen ist. Umgesetztes wird hier gelöscht, Entscheidungen und Messwerte stehen in [decisions.md](decisions.md).

## Neue Stockwerke
Kantine und Chefetage sollten folgen, wenn der Serverraum gut ankommt. Wie er sollen sie im Personalbüro wählbar sein und durch Siege freigeschaltet werden.

### Kantine
- **Umgebung:** rutschige Suppenpfützen und rollende Tabletts
- **Boss:** die Kantinenchefin mit Schöpfkelle, Angriffe Kellenschlag und Suppenwelle

### Chefetage
- **Umgebung:** Teppich, Marmor und Drehtüren
- **Boss:** der Vorstand, drei Gegner auf einmal, die sich gegenseitig schützen

## Neue Gegner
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

## Neue Bosse
Im Serverraum sind die ersten beiden Bosse bisher dieselben wie im Großraumbüro. Die Bosse für Kantine und Chefetage stehen oben bei ihren Stockwerken.

| Boss | Wo und wann | Angriffe |
|---|---|---|
| Serverschrank | Serverraum, 12 Uhr statt Drucker | setzt Kabel unter Strom, startet Fehlermeldungen |
| Hacker | Serverraum, 15 Uhr statt Meeting | teleportiert sich, vertauscht kurz die Steuerung |
| Kaffeemaschine | Großraumbüro, 12 Uhr im Wechsel mit dem Drucker | heiße Pfützen, Dampfstrahl im Kreis |

## Neue Waffen
Jede Waffe bekommt eine Ausstattung, eine Superwaffe, eine eigene Figur und eine Aufgabe zum Freischalten.

| Waffe | Wirkung | Ausstattung | Superwaffe | Figur |
|---|---|---|---|---|
| Schaumstoffblaster | verschießt schnelle Salven in Laufrichtung, die Pfeile prallen von Gegnern auf andere ab | Ersatzmagazin: ein Schuss mehr pro Salve, auch für Tacker und Gummiband | Schaumstoff-Minigun: Dauerfeuer in alle Richtungen, die Pfeile bleiben kurz liegen und bremsen Gegner | Werkstudent: schießt schneller, macht aber weniger Schaden pro Treffer |
| Haftnotizen | kleben an Gegnern, bremsen sie und platzen dann | Textmarker: mehr kritische Treffer | Zettelwirtschaft: springt auf Nachbarn über | Projektmanagerin |
| Aktenkoffer | fliegt als Bumerang hin und zurück | Aktenwagen: Geschosse werden größer | Rollkoffer: zieht Gegner mit | Außendienstler |
| Ventilator | bläst Gegner in einem Kegel weg | Verlängerungskabel: stärkerer Rückstoß | Klimaanlage: friert Gegner kurz ein | Haustechnikerin |

| Waffe | Mögliche Aufgabe zum Freischalten |
|---|---|
| Schaumstoffblaster | 100 Gegner in einer Minute erledigen |
| Haftnotizen | drei Ausstattungen auf Stufe 5 bringen |
| Aktenkoffer | den Chef im Großraumbüro ohne Krankenschein besiegen |
| Ventilator | im Serverraum gewinnen |

- **Schaumstoffblaster:** Enricos Idee einer Nerf Gun. „Nerf“ ist eine eingetragene Marke, deshalb der neutrale Name, auf Englisch „Foam Blaster“. Anders als der Tacker zielt er nicht selbst, sondern über die Laufrichtung, dafür trifft er mehr Gegner.
- **Reihenfolge:** eine Waffe nach der anderen, jeweils mit dem Bot nachgemessen. Vorschlag: mit dem Schaumstoffblaster anfangen.
- **Zu beachten:** Je mehr Waffen es gibt, desto seltener taucht die passende Ausstattung auf. Das muss ausgeglichen werden.

## Gemeinsame Bestenliste für die tägliche Schicht
Bisher vergleicht man sich über den kopierten Ergebnistext. Eine Bestenliste müsste die Ergebnisse zentral speichern, das Spiel bräuchte also zum ersten Mal einen Server.

## Noch zu prüfen
- **Sounds:** Musik und Effekte wurden noch nicht nach Gehör abgestimmt, besonders die Sirene beim Feueralarm.
- **Handy:** Getestet ist nur die Handyansicht im Desktop-Browser, kein echtes Gerät.
- **Montag und Quartalsabschluss:** Dazu gibt es erst wenige Messrunden (siehe [Schwierigkeit](decisions.md#schwierigkeit)).
