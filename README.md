# Cubicle Survivors

Ein Büro-Albtraum als Survivors-Spiel für den Browser. Halte von 9 bis 17 Uhr gegen lebende Aktenordner, E-Mails und Termine durch, dann will der Chef noch kurz mit dir reden. Die Spieltexte sind auf Deutsch.

## Spielen

`index.html` im Browser öffnen. Es gibt keine Installation und keinen Build-Schritt. Eine Internetverbindung wird nur für die Schriften gebraucht, ohne sie erscheinen Ersatzschriften.

- **Laufen:** WASD, Pfeiltasten oder Finger ziehen
- **Angreifen:** passiert von selbst
- **Levelaufstieg:** eine von drei Haftnotizen wählen

## Inhalt

- Vier Spielfiguren und ein Büro-Shop mit dauerhaften Verbesserungen
- Zwei Stockwerke: Großraumbüro und Serverraum
- Zufallsereignisse, Bosse und Erfolge
- Tägliche Schicht mit gleichen Bedingungen für alle und Ergebnis zum Kopieren

Offene Ideen und bisherige Entscheidungen stehen in [IDEAS.md](IDEAS.md).

## Technik

Alles steckt in `index.html`: HTML, CSS und JavaScript ohne Bibliotheken. Grafik entsteht per Canvas 2D, Sounds per Web Audio. Spielstände liegen im `localStorage` des Browsers.

Die Speicherschlüssel beginnen mit `feierabend-`, dem früheren Namen des Spiels. Sie dürfen nicht umbenannt werden, sonst gehen vorhandene Spielstände verloren. Auch die Feldnamen und Kennungen im Spielstand waren früher deutsch, `readSave` übersetzt solche Stände beim Laden.

Bezeichner und Dateinamen sind auf Englisch, Spieltexte, Kommentare und Dokumentation auf Deutsch.

Mit `index.html#test` stellt das Spiel unter `window.test` Hilfsfunktionen zum Testen bereit.

## Testen

Dafür wird [Node.js](https://nodejs.org) ab Version 14 gebraucht, zu installieren ist sonst nichts.

- `node tests/check.js` prüft in wenigen Sekunden wichtige Spielregeln, zum Beispiel dass die tägliche Schicht für alle gleich ist.
- `node tests/simulation.js` misst die Schwierigkeit: Ein Bot spielt 40 Arbeitstage, die Ausgabe nennt den Anteil gewonnener Runden. Mit `--rounds 100 --place server --bot random` lassen sich Anzahl, Stockwerk und Spielweise ändern, weitere Optionen stehen am Anfang der Datei.

Einzelne Ergebnisse schwanken stark. Für einen Vergleich vor und nach einer Änderung sind mindestens 100 Runden je Stand sinnvoll. Der Bot weicht den Kabeln im Serverraum nicht aus, dort schneidet er also schlechter ab als ein Mensch.
