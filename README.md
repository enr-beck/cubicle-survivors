# Feierabend: Cubicle Survivors

Ein Büro-Albtraum als Survivors-Spiel für den Browser. Halte von 9 bis 17 Uhr gegen lebende Aktenordner, E-Mails und Termine durch, dann will der Chef noch kurz mit dir reden. Das Spiel gibt es auf Deutsch und Englisch, umschalten lässt es sich mit **DE** und **EN** auf dem Startbildschirm.

![Großraumbüro: Die Buchhalterin mit Laserpointer gegen E-Mails, Telefone und den Drucker](docs/images/office.webp)

| Serverraum | Kantine |
|---|---|
| ![Serverraum: Der Abteilungsleiter gegen den Hacker, der gleich die Steuerung vertauscht](docs/images/server-room.webp) | ![Kantine: Die Gärtnerin mit ihren Pflanzen gegen die Spülmaschine](docs/images/canteen.webp) |

Jede der elf Figuren startet mit einer eigenen Waffe:

![Alle elf Spielfiguren mit ihrer Waffe: Sachbearbeiter, Praktikantin, Buchhalterin, Barista, Hausmeister, IT-Kollegin, Abteilungsleiter, Azubi, Gärtnerin, Werkstudent und Außendienstler](docs/images/characters.webp)

**In English:** An office nightmare as a survivors game for your browser. Hold out from 9 to 5 against living binders, emails and meetings, then the boss just wants a quick word. Eleven characters, three floors, playable with keyboard, controller or touch. It is free and needs no account: [play it here](https://enr-beck.github.io/cubicle-survivors/) and press **EN** on the start screen. The rest of this page is in German, the full [changelog](CHANGELOG.md) is in English.

## Spielen

**<https://enr-beck.github.io/cubicle-survivors/>**

Spielstände bleiben im jeweiligen Browser und gelten nur für die Adresse, unter der gespielt wurde.

Das Spiel lässt sich als App installieren und läuft dann auch ohne Netz:

- **Android und Computer (Chrome, Edge):** im Browsermenü „App installieren“ oder „Zum Startbildschirm hinzufügen“
- **iPhone und iPad:** in Safari „Teilen“, dann „Zum Home-Bildschirm“. Die App hat dort einen eigenen Spielstand, der aus Safari wird nicht übernommen.

Steuerung:

- **Laufen:** WASD, Pfeiltasten, linker Stick oder Steuerkreuz am Controller, Finger ziehen
- **Ausweichen:** Leertaste, A am Controller oder der Knopf unten rechts auf dem Handy. Du rollst auf dem Bürostuhl ein kurzes Stück und bist dabei unverwundbar
- **Angreifen:** passiert von selbst
- **Levelaufstieg:** eine von drei Haftnotizen wählen, neu mischen oder einmal pro Runde etwas für den Rest des Tages streichen
- **Pause und Ton:** Esc oder P macht Pause, M schaltet den Ton. Beides geht auch über die Knöpfe oben rechts
- **Controller in Menüs:** Stick oder Steuerkreuz zum Auswählen, A nimmt, B geht zurück, Start macht Pause, LB und RB wechseln den Bereich im Personalbüro, der rechte Stick scrollt, Back schaltet den Ton

## Inhalt

- Elf Spielfiguren, eine für jede Waffe, freigeschaltet durch Aufgaben mit dieser Waffe
- Sieben der elf Waffen werden durch Erfolge freigeschaltet
- Kleine Boni ohne Obergrenze, sobald Waffen und Ausstattung voll ausgebaut sind
- Ein Büro-Shop mit 14 dauerhaften Verbesserungen, zum Beispiel mehr Leben oder eine Auswahl gleich zu Beginn
- Outfits und Böden zum Kaufen, nur fürs Aussehen
- Zielvereinbarung: vor dem Arbeitstag Geld auf ein Ziel setzen und doppelt zurückbekommen
- Drei Stockwerke mit eigenen Gegnern und Bossen: Großraumbüro, Serverraum und Kantine
- Einstellungen für Lautstärke, Sprache, Vollbild, Auflösung, Kamera, Effekte und Bildschirmwackeln, auch aus der Pause
- 15 Musikstücke, fünf je Stockwerk, in jeder Runde neu gemischt
- Gegner mit eigenem Verhalten, zum Beispiel ein Dieb, der Erfahrung klaut, ein Kopierer, der andere Gegner vervielfältigt, und eine Mikromanagerin, unter deren Blick Waffen langsamer laden
- Zufallsereignisse, Bosse und Erfolge
- Genaue Werte beim Levelaufstieg, zum Beispiel „+40 % Schaden“
- Seitenleiste mit allen aktuellen Boni bei Auswahl und Pause, mit Erklärung zu jeder Waffe und Ausstattung
- Statistik mit Runden und Siegen je Stockwerk, Arbeitstag, Figur und gekauften Upgrades, nur auf dem eigenen Gerät gespeichert
- Fortschrittsbalken, der zeigt, wann die Bosse erscheinen
- Tägliche Schicht mit gleichen Bedingungen für alle und Ergebnis zum Kopieren

Offene Ideen stehen im [Backlog](planning/backlog.md), bisherige Entscheidungen und Messwerte in [decisions.md](planning/decisions.md), größere laufende Arbeiten in [plan.md](planning/plan.md). Was sich je Version geändert hat, zeigt das Spiel unter „Was ist neu?“ auf dem Startbildschirm. Vollständig steht es auf Englisch im [Changelog](CHANGELOG.md), die [deutsche Fassung](CHANGELOG.de.md) enthält nur, was Spieler bemerken.

## Technik

HTML, CSS und JavaScript ohne Bibliotheken, aufgeteilt in ES-Module unter `src/`. Grafik entsteht per Canvas 2D, bei vollen Effekten mit Nachbearbeitung per WebGL, Sounds per Web Audio. Spielstände liegen im `localStorage` des Browsers. Die Schriften (Barlow, Barlow Condensed und Kalam) kommen über [Fontsource](https://fontsource.org) in den Build, das Spiel lädt also nichts von fremden Servern.

| Ort | Inhalt |
|---|---|
| `index.html`, `src/style.css` | Seitengerüst und Gestaltung |
| `src/main.js` | Einstieg mit der Spielschleife |
| `src/state.js`, `src/save.js`, `src/settings.js` | Zustand der laufenden Runde, Spielstand und Einstellungen |
| `src/lang/`, `src/i18n.js` | Spieltexte auf Deutsch (`de.js`) und Englisch (`en.js`), Sprachwahl |
| `src/data/` | Werte zu Waffen, Gegnern, Tagesablauf, Figuren, Shop und Erfolgen, Musikstücke |
| `src/game/` | Spiellogik |
| `src/graphics/` | Figuren und Zeichnen |
| `src/ui/` | Bildschirme und Anzeigen |
| `public/` | Manifest und Symbole der installierbaren App |
| `src/pwa.js`, `src/service-worker.js` | Offline-Betrieb und Hinweis auf neue Versionen |

Die Speicherschlüssel beginnen mit `cubicle-survivors-`. Früher hieß das Spiel nur „Feierabend“ und speicherte unter `feierabend-` mit deutschen Feldnamen. Gibt es noch keinen neuen Stand, übernimmt das Spiel den alten automatisch.

Bezeichner und Dateinamen sind auf Englisch, Kommentare und Dokumentation auf Deutsch.

Mit `#test` am Ende der Adresse stellt das Spiel unter `window.test` Hilfsfunktionen zum Testen bereit.

## Entwickeln

Dafür wird [Node.js](https://nodejs.org) ab Version 22.12 gebraucht. `index.html` per Doppelklick zu öffnen funktioniert nicht, weil Browser ES-Module nur von einem Server laden.

- `npm install` richtet einmalig [Vite](https://vite.dev), [Prettier](https://prettier.io), [Playwright](https://playwright.dev) und die Schriften ein.
- `npm run dev` startet das Spiel lokal und zeigt Änderungen sofort.
- `npm run build` baut die fertige Seite nach `dist/`, `npm run preview` zeigt sie an. Nur dort läuft der Service Worker, in der Entwicklung bleibt er aus.
- `npm run format` formatiert den Code.

Jeder Push wird geprüft. Auf `main` wird der Build danach auf GitHub Pages veröffentlicht, aber nur, wenn alle Prüfungen bestanden sind.

## Testen

- `node tests/check.js` prüft in wenigen Sekunden wichtige Spielregeln, zum Beispiel dass die tägliche Schicht für alle gleich ist.
- `npm run test:browser` baut das Spiel und bedient es in einem echten Browser, in Desktop- und Handygröße: Start einer Runde, Levelaufstieg, Neuladen, alle Bildschirme in beiden Sprachen (ragt Text heraus, ist er verdeckt, zu klein oder zu blass?) sowie Offline-Start und Aktualisierung der App. Der Browser dafür wird einmalig mit `npx playwright install chromium` geladen.
- `node tests/simulation.js` misst die Schwierigkeit: Ein Bot spielt 40 Arbeitstage, die Ausgabe nennt den Anteil gewonnener Runden. Mit `--rounds 100 --place server --bot random` lassen sich Anzahl, Stockwerk und Spielweise ändern, weitere Optionen stehen am Anfang der Datei.

Die beiden Befehle mit `node` laufen auch ohne `npm install`.

Einzelne Ergebnisse der Simulation schwanken stark. Für einen Vergleich vor und nach einer Änderung sind mindestens 100 Runden je Stand sinnvoll. Der Bot weicht den Kabeln im Serverraum nicht aus, dort schneidet er also schlechter ab als ein Mensch.
