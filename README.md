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

## Technik

Alles steckt in `index.html`: HTML, CSS und JavaScript ohne Bibliotheken. Grafik entsteht per Canvas 2D, Sounds per Web Audio. Spielstände liegen im `localStorage` des Browsers.

Die Speicherschlüssel beginnen mit `feierabend-`, dem früheren Namen des Spiels. Sie dürfen nicht umbenannt werden, sonst gehen vorhandene Spielstände verloren.

Mit `index.html#test` stellt das Spiel unter `window.test` Hilfsfunktionen zum Testen bereit.
