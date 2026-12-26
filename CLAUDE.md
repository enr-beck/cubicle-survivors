# CLAUDE.md

**Feierabend: Cubicle Survivors** ist ein Survivors-Spiel im Büro für den Browser, mit Canvas 2D und Web Audio, ohne Server. Überblick und Technik stehen in `README.md`.

**Vor Vorschlägen und neuen Inhalten lesen:** `planning/backlog.md` mit offenen Ideen und `planning/decisions.md` mit getroffenen Entscheidungen und Richtwerten zur Schwierigkeit.

## Sprache
- **Englisch:** Dateinamen und alle Bezeichner im Code, also Funktionen, Variablen, CSS-Klassen, Element-IDs, interne Kennungen, Speicherfelder und Testoptionen.
- **Deutsch:** Kommentare, Dokumentation und Commit-Messages. Ausnahme ist `CHANGELOG.md` auf Englisch.
- **Deutsch und Englisch:** alle Spieltexte, getrennt in `src/lang/de.js` und `src/lang/en.js`.

## Dateien
- `index.html`: Seitengerüst, `src/style.css`: Gestaltung
- `src/main.js`: Einstieg mit der Spielschleife
- `src/state.js`: `game`, der veränderliche Zustand der laufenden Runde, den alle Module teilen
- `src/save.js`: Spielstand laden, übersetzen und speichern
- `src/settings.js`: Einstellungen des Geräts laden und speichern, der Bildschirm dazu ist `src/ui/settings.js`
- `src/canvas.js`, `src/input.js`, `src/controls.js`, `src/gamepad.js`, `src/sound.js`, `src/util.js`: Zeichenfläche, Laufrichtung, Tastatur und Knöpfe, Controller, Ton, Helfer
- `src/music.js`: übersetzt die Musikstücke aus `src/data/music.js` in Töne und wechselt sie in der Runde
- `src/changelog.js`: zerlegt `CHANGELOG.md` und `CHANGELOG.de.md` für „Was ist neu?“ im Spiel
- `src/lang/`: alle Spieltexte, `de.js` und `en.js` mit gleichem Aufbau, `src/i18n.js`: Sprachwahl, Zahlen, Geld und Datum
- `src/data/`: Waffen, Gegner, Tagesablauf, Stockwerke, Figuren, Shop, Outfits, Böden, Ziele der Zielvereinbarung, Grenzwerte der Statistik, Musikstücke, Erfolge und worin Gegner zerfallen (`debris.js`) als reine Daten
- `src/game/`: Spiellogik, `update.js` ist ein Zeitschritt
- `src/game/roll.js`: Ausweichrolle, Werte in `ROLL` in `src/data/days.js`
- `src/graphics/`: Figuren (`art.js`), Outfits (`outfits.js`), Bilder der Erfolge (`badges.js`), Böden zum Kaufen (`floors.js`), Kleinkram am Boden (`decor.js`), Licht, Leuchten, Spuren und Teilchen (`effects.js`, abschaltbar über `level.js`), Nachbearbeitung mit WebGL (`post.js`) und Zeichnen (`render.js`)
- `src/ui/`: Bildschirme und Anzeigen
- `src/pwa.js`, `src/service-worker.js`: installierbare App, Offline-Betrieb und Aktualisierung. Die Dateiliste setzt `vite.config.js` beim Build ein
- `public/`: Manifest und App-Symbole, werden unverändert in den Build kopiert
- `docs/images/`: Bilder für die README, gehören nicht zum Spiel und kommen nicht in den Build
- `tests/check.js`: schnelle Prüfungen der Spielregeln, startet für die ganzen Arbeitstage des Bots `tests/day.js` je Stockwerk in einem eigenen Prozess
- `tests/simulation.js`: Schwierigkeit messen, mit dem Bot aus `tests/bot.js`
- `tests/environment.js`: lädt das Spiel in Node, mit Attrappen für Bildschirm, Ton und Speicher
- `tests/browser/`: Playwright-Tests für den Build in einem echten Browser, in Desktop- und Handygröße (`playwright.config.js`)

Vite baut das Spiel nach `dist/`, `.github/workflows/ci.yml` prüft jeden Push und veröffentlicht auf `main` genau den geprüften Build. Das Spiel selbst kommt ohne Bibliotheken aus.

Die Tests steuern das Spiel über `window.test` (nur mit `#test` in der Adresse). Wer dort etwas umbenennt, passt die Tests mit an.

## Regeln
- **Zustand gehört in `game`,** wenn mehr als ein Modul ihn ändert. Importierte Variablen lassen sich nicht neu zuweisen.
- **Rules never depend on the camera:** code in `src/game/` uses `field()` from `src/canvas.js`, only drawing uses `vis()`.
- **Kein Spieltext außerhalb von `src/lang/`,** ausgenommen die beiden Changelogs. Neue Texte immer in beiden Sprachen ergänzen, feste Beschriftungen in `index.html` über `data-text` und `data-label`. Texte erst beim Anzeigen aus `texts` lesen und nicht speichern, sonst bleiben sie nach dem Umschalten in der alten Sprache.
- **Module importieren sich nicht im Kreis.**
- **Spielstände müssen ladbar bleiben.** Wer Speicherschlüssel, Felder oder gespeicherte Kennungen (Figuren, Upgrades, Erfolge, Stockwerke) ändert, übersetzt alte Stände beim Laden und ergänzt eine Prüfung in `tests/check.js`. Auch die Übernahme der alten `feierabend-*`-Stände bleibt erhalten.
- **Die tägliche Schicht ist für alle gleich.** Figur, Stockwerk, Arbeitstag, Ereignisse und Upgrade-Angebote hängen nur vom Datum ab. Zufall dafür kommt aus `seededRandom`, nie aus `Math.random`. Gegner dürfen zufällig erscheinen.
- **Shop-Käufe zählen in der täglichen Schicht nicht**, dafür sind dort alle Waffen verfügbar.
- **Einsätze der Zielvereinbarung** werden beim Einstempeln abgebucht und nur einmal abgerechnet, am ersten Ende der Runde.
- **Neue Spielregel, neue Prüfung** in `tests/check.js`.

## Prüfen
- **Nach jeder Änderung am Spiel oder an den Tests:** `node tests/check.js` (wenige Sekunden) und `npm run format`. Die CI prüft bei jedem Push Formatierung, Spielregeln und den Build im Browser.
- **Nach Änderungen an Gegnern, Waffen, Upgrades oder Ereignissen:** Schwierigkeit vorher und nachher messen, zum Beispiel mit `node tests/simulation.js --rounds 100`, und mit den Richtwerten in `planning/decisions.md` vergleichen. Der normale Tag im Großraumbüro soll so schwer bleiben, wie er ist. 40 Runden dauern etwa eine Minute, kleine Unterschiede sind Zufall.
- **Nach Änderungen an Darstellung oder Bedienung:** mit `npm run dev` im Browser ansehen, auch in Handygröße mit Touch. Danach `npm run test:browser` (etwa 20 Sekunden), einmalig vorher `npx playwright install chromium`.
- **Neuer Bildschirm:** in den Test „Alle Bildschirme sind lesbar“ in `tests/browser/game.spec.js` aufnehmen.
- **Nach Änderungen am Service Worker:** `npm run test:browser` ausführen und mit `npm run build` und `npm run preview` ansehen, in der Entwicklung ist er aus.

## Planung
In `planning/` liegen `backlog.md`, `decisions.md` und seit der Kantine `plan.md` mit den Phasendateien. Weitere Dateien entstehen erst, wenn sie gebraucht werden:
- **`phase-NNN-<thema>.md`:** nur wenn eine Arbeit mehrere Pull Requests braucht oder vorher Entscheidungen von Enrico nötig sind, zum Beispiel für ein neues Stockwerk. Sonst reicht der Eintrag im Backlog.
- **`plan.md`:** kurze Übersicht der Phasen, zusammen mit der ersten Phasendatei.
- **`learnings.md`:** mit der ersten Erkenntnis, die spätere Arbeit betrifft und nicht in Code, Tests oder `decisions.md` steht.

## Arbeitsweise
- Vor dem Start den aktuellen Stand von `main` holen, dort wird auch direkt gepusht.
- Änderungen als Pull Request mit einem Thema. Dazu mindestens ein passendes, vorhandenes Label setzen. Fehlt eins, nachfragen statt es anzulegen.
- **Version und Changelog:** Jeder Pull Request bekommt in `CHANGELOG.md` oben einen eigenen Eintrag mit der nächsten Patch-Version (`0.1.26` → `0.1.27`) und dem Datum, auf Englisch wie in forge-table und quadrant-reign. Was Spieler nicht bemerken, endet auf „(for development)“. Eine neue Minor-Version nur, wenn Enrico es verlangt. Die Nummer steht nur in den Changelogs, nicht in `package.json`.
- **Changelog auf Deutsch:** Das Spiel zeigt die Einträge unter „Was ist neu?“. Was Spieler bemerken, kommt deshalb zusätzlich auf Deutsch in `CHANGELOG.de.md`, mit gleicher Version, gleichem Datum und gleicher Zahl von Einträgen je Gruppe (Neu, Geändert, Behoben, Entfernt), ohne Verweis auf den Pull Request. Einträge mit „(for development)“ fehlen dort. `tests/check.js` meldet Abweichungen.
- **Mehrere offene Pull Requests:** Den Eintrag als letzten Schritt schreiben, mit der nächsten freien Nummer nach dem aktuellen `main`. Wer zuerst gemergt wird, behält seine Nummer. Die anderen holen danach `main`, lassen fremde Einträge unverändert und setzen ihren eigenen mit neuer Nummer darüber. Nummern anderer offener Pull Requests nicht reservieren, es soll keine Lücken geben.
- `README.md` und `planning/` im selben Pull Request aktuell halten: umgesetzte Ideen aus dem Backlog löschen, neue Entscheidungen und Messwerte in `decisions.md` eintragen.
