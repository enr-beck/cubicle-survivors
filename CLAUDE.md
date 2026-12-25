# CLAUDE.md

**Cubicle Survivors** ist ein Survivors-Spiel im Büro für den Browser, mit Canvas 2D und Web Audio, ohne Server. Überblick und Technik stehen in `README.md`.

**Vor Vorschlägen und neuen Inhalten `IDEAS.md` lesen:** Dort stehen offene Ideen, getroffene Entscheidungen und Richtwerte zur Schwierigkeit.

## Sprache
- **Englisch:** Dateinamen und alle Bezeichner im Code, also Funktionen, Variablen, CSS-Klassen, Element-IDs, interne Kennungen, Speicherfelder und Testoptionen.
- **Deutsch:** Spieltexte, Kommentare, Dokumentation und Commit-Messages.

## Dateien
- `index.html`: das Spiel
- `tests/check.js`: schnelle Prüfungen der Spielregeln
- `tests/simulation.js`: Schwierigkeit messen, mit dem Bot aus `tests/bot.js`
- `tests/environment.js`: lädt das Spiel in Node, mit Attrappen für Bildschirm, Ton und Speicher

Die Tests steuern das Spiel über `window.test` (nur bei `index.html#test`). Wer dort etwas umbenennt, passt die Tests mit an.

## Regeln
- **Spielstände müssen ladbar bleiben.** Wer Speicherschlüssel, Felder oder gespeicherte Kennungen (Figuren, Upgrades, Erfolge, Stockwerke) ändert, übersetzt alte Stände beim Laden und ergänzt eine Prüfung in `tests/check.js`. Auch die Übernahme der alten `feierabend-*`-Stände bleibt erhalten.
- **Die tägliche Schicht ist für alle gleich.** Figur, Stockwerk, Arbeitstag, Ereignisse und Upgrade-Angebote hängen nur vom Datum ab. Zufall dafür kommt aus `seededRandom`, nie aus `Math.random`. Gegner dürfen zufällig erscheinen.
- **Shop-Käufe zählen in der täglichen Schicht nicht**, dafür sind dort alle Waffen verfügbar.
- **Neue Spielregel, neue Prüfung** in `tests/check.js`.

## Prüfen
- **Nach jeder Änderung am Spiel oder an den Tests:** `node tests/check.js` (wenige Sekunden). Die CI führt es bei jedem Push aus.
- **Nach Änderungen an Gegnern, Waffen, Upgrades oder Ereignissen:** Schwierigkeit vorher und nachher messen, zum Beispiel mit `node tests/simulation.js --rounds 100`, und mit den Richtwerten in `IDEAS.md` vergleichen. Der normale Tag im Großraumbüro soll so schwer bleiben, wie er ist. 40 Runden dauern etwa eine Minute, kleine Unterschiede sind Zufall.
- **Nach Änderungen an Darstellung oder Bedienung:** im Browser ansehen, auch in Handygröße mit Touch.

## Arbeitsweise
- Vor dem Start den aktuellen Stand von `main` holen, dort wird auch direkt gepusht.
- Änderungen als Pull Request mit einem Thema. Dazu mindestens ein passendes, vorhandenes Label setzen. Fehlt eins, nachfragen statt es anzulegen.
- `README.md` und `IDEAS.md` im selben Pull Request aktuell halten: umgesetzte Ideen nach „Umgesetzt“ verschieben, neue Entscheidungen und Messwerte eintragen.
