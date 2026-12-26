# CLAUDE.md

**Feierabend: Cubicle Survivors** is a survivors game set in an office. It runs in the browser with Canvas 2D and Web Audio, without a server. See `README.md` for an overview and the technical side.

**Read before making suggestions or adding content:** `planning/backlog.md` with open ideas and `planning/decisions.md` with decisions made and reference values for difficulty.

## Language
- **English:** file names, comments and all identifiers in the code, meaning functions, variables, CSS classes, element IDs, internal IDs, save fields and test options.
- **English:** all Markdown files, commit messages, and pull request titles and descriptions. The only exception is `CHANGELOG.de.md`, because the game shows it to German players.
- **Not translated yet:** many comments and test messages are still German, a separate pull request will change them. Write new ones in English.
- **German and English:** all game texts, kept apart in `src/lang/de.js` and `src/lang/en.js`. In documentation, use the names from `en.js`.

## Files
- `index.html`: page skeleton, `src/style.css`: styling
- `src/main.js`: entry point with the game loop
- `src/state.js`: `game`, the mutable state of the current run, shared by all modules
- `src/save.js`: load and store the save
- `src/settings.js`: load and store the settings of the device, the screen for them is `src/ui/settings.js`
- `src/canvas.js`, `src/input.js`, `src/controls.js`, `src/gamepad.js`, `src/sound.js`, `src/util.js`: canvas, walking direction, keyboard and buttons, controller, sound, helpers
- `src/music.js`: turns the tracks from `src/data/music.js` into sound and switches between them during a run
- `src/changelog.js`: parses `CHANGELOG.md` and `CHANGELOG.de.md` for "What's new?" in the game
- `src/lang/`: all game texts, `de.js` and `en.js` with the same structure, `src/i18n.js`: language choice, numbers, money and dates
- `src/data/`: weapons, enemies, daily schedule, floors, characters, shop, outfits, floor coverings, performance targets, limits for the statistics, music tracks, achievements and what enemies break into (`debris.js`), as plain data
- `src/game/`: game logic, `update.js` is one time step
- `src/game/roll.js`: dodge roll, values in `ROLL` in `src/data/days.js`
- `src/graphics/`: figures (`art.js`), outfits (`outfits.js`), achievement pictures (`badges.js`), floor coverings to buy (`floors.js`), small items on the floor (`decor.js`), light, glow, trails and particles (`effects.js`, can be turned off via `level.js`), post-processing with WebGL (`post.js`) and drawing (`render.js`)
- `src/ui/`: screens and displays
- `src/pwa.js`, `src/service-worker.js`: installable app, offline use and updates. `vite.config.js` inserts the file list during the build
- `public/`: manifest and app icons, copied into the build unchanged
- `docs/images/`: pictures for the README, not part of the game and not included in the build
- `tests/check.js`: fast checks of the game rules. For the bot's full workdays it starts `tests/day.js` in a separate process per floor
- `tests/simulation.js`: measures difficulty, using the bot from `tests/bot.js`
- `tests/environment.js`: loads the game in Node, with stand-ins for screen, sound and storage
- `tests/browser/`: Playwright tests for the build in a real browser, in desktop and phone size (`playwright.config.js`)

Vite builds the game into `dist/`. `.github/workflows/ci.yml` checks every push and, on `main`, publishes exactly the build that was checked. The game itself uses no libraries.

The tests control the game through `window.test` (only with `#test` in the address). If you rename something there, adjust the tests too.

<<<<<<< HEAD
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
=======
## Rules
- **State belongs in `game`** if more than one module changes it. Imported variables cannot be reassigned.
- **No game text outside `src/lang/`,** except for the two changelogs. Always add new texts in both languages, and fixed labels in `index.html` via `data-text` and `data-label`. Read texts from `texts` only when displaying them and don't store them, otherwise they stay in the old language after switching.
- **Modules must not import each other in a circle.**
- **No backward compatibility until the next minor version** (Enrico, 2026-12-26). Save fields, ids, prices and the daily shift may simply change, without converting older saves and without start dates. If something in a current save gets lost, say so in the pull request. Loading must still only discard broken or unknown values, never fail on them.
- **The daily shift is the same for everyone.** Character, floor, workday, events and upgrade offers depend only on the date. Randomness for them comes from `seededRandom`, never from `Math.random`. Enemies may appear at random.
- **Shop purchases don't count in the daily shift**, but all weapons are available there.
- **Stakes for performance targets** are deducted when clocking in and settled only once, at the first end of the run.
- **New game rule, new check** in `tests/check.js`.
>>>>>>> f11835aa0501883234f2129f959222ae588d09ab

## Checking
- **After every change to the game or the tests:** `node tests/check.js` (a few seconds) and `npm run format`. On every push, CI checks the formatting, the game rules and the build in the browser.
- **After changes to enemies, weapons, upgrades or events:** measure the difficulty before and after, for example with `node tests/simulation.js --rounds 100`, and compare it with the reference values in `planning/decisions.md`. The normal day in the open-plan office should stay as hard as it is. 40 runs take about a minute, small differences are chance.
- **After changes to visuals or controls:** look at it in the browser with `npm run dev`, also in phone size with touch. Then run `npm run test:browser` (about 20 seconds), once preceded by `npx playwright install chromium`.
- **New screen:** add it to the test „Alle Bildschirme sind lesbar“ in `tests/browser/game.spec.js`.
- **After changes to the service worker:** run `npm run test:browser` and look at it with `npm run build` and `npm run preview`, it is off during development.

## Planning
`planning/` contains `backlog.md`, `decisions.md` and, since the canteen, `plan.md` with the phase files. Further files are only created when they are needed:
- **`phase-NNN-<topic>.md`:** only if a piece of work needs several pull requests or decisions from Enrico beforehand, for example for a new floor. Otherwise the backlog entry is enough.
- **`plan.md`:** short overview of the phases, together with the first phase file.
- **`learnings.md`:** with the first insight that affects later work and is not in code, tests or `decisions.md`.

## Way of working
- Fetch the current `main` before starting, people also push there directly.
- Make changes as a pull request with one topic. Set at least one fitting, existing label. If none fits, ask instead of creating one.
- **Version and changelog:** Every pull request gets its own entry at the top of `CHANGELOG.md` with the next patch version (`0.1.26` → `0.1.27`) and the date, as in forge-table and quadrant-reign. Anything players don't notice ends with "(for development)". A new minor version only if Enrico asks for it. The number appears only in the changelogs, not in `package.json`.
- **German changelog:** The game shows the entries under "What's new?". Anything players notice therefore also goes into `CHANGELOG.de.md` in German, with the same version, the same date and the same number of entries per group (Neu, Geändert, Behoben, Entfernt for Added, Changed, Fixed, Removed), without a link to the pull request. Entries marked "(for development)" are left out there. `tests/check.js` reports differences.
- **Several open pull requests:** Write the entry as the last step, with the next free number after the current `main`. Whoever is merged first keeps their number. The others then fetch `main`, leave other entries unchanged and put their own above them with a new number. Don't reserve numbers of other open pull requests, there should be no gaps.
- Keep `README.md` and `planning/` up to date in the same pull request: delete implemented ideas from the backlog, add new decisions and measurements to `decisions.md`.
