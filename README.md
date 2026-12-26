# Feierabend: Cubicle Survivors

An office nightmare as a survivors game for your browser. Hold out from 9 to 5 against living binders, emails and meetings, then the boss just wants a quick word. It is free and needs no account. The game is available in German and English and starts in German, switch with **DE** and **EN** on the start screen.

![Open-plan office: the accountant with a laser pointer against emails, phones and the printer](docs/images/office.webp)

| Server room | Canteen |
|---|---|
| ![Server room: the department head against the hacker, who is about to swap the controls](docs/images/server-room.webp) | ![Canteen: the gardener with their plants against the dishwasher](docs/images/canteen.webp) |

Each of the eleven characters starts with a weapon of their own:

![All eleven characters with their weapons: office clerk, intern, accountant, barista, janitor, IT colleague, department head, apprentice, gardener, working student and sales rep](docs/images/characters.webp)

## Playing

**<https://enr-beck.github.io/cubicle-survivors/>**

Saves stay in the browser you play in and only apply to the address you played at.

The game can be installed as an app and then also runs offline:

- **Android and computer (Chrome, Edge):** "Install app" or "Add to Home screen" in the browser menu
- **iPhone and iPad:** in Safari "Share", then "Add to Home Screen". The app has its own save there, the one from Safari is not carried over.

Controls:

- **Move:** WASD, arrow keys, left stick or D-pad on a controller, drag a finger
- **Dodge:** space bar, A on a controller or the button at the bottom right on a phone. You roll a short distance on your office chair and are invulnerable while doing so
- **Attack:** happens by itself
- **Level up:** pick one of three sticky notes, reshuffle, or once per run dismiss something for the rest of the day
- **Pause and sound:** Esc or P pauses, M toggles the sound. Both also work with the buttons at the top right
- **Controller in menus:** stick or D-pad to select, A confirms, B goes back, Start pauses, LB and RB switch tabs in the HR office, the right stick scrolls, Back toggles the sound

## Content

<<<<<<< HEAD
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
=======
- Eleven characters, one for each weapon, unlocked by tasks with that weapon
- Seven of the eleven weapons are unlocked by achievements
- Small bonuses without a limit once weapons and gear are maxed
- An office shop with 14 permanent upgrades, for example more health or a pick right at the start
- Outfits and floor coverings to buy, only for looks
- Performance target: stake money on a target before the workday and get double back
- Three floors with their own enemies and bosses: open-plan office, server room and canteen
- Settings for volume, language, full screen, resolution, effects and screen shake, also from the pause menu
- 15 music tracks, five per floor, shuffled anew in every run
- Enemies with their own behaviour, for example a thief who steals experience, a copier that duplicates other enemies, and a micromanager under whose gaze weapons reload more slowly
- Random events, bosses and achievements
- Exact values when levelling up, for example "+40% damage"
- Sidebar with all current bonuses when picking and pausing, with an explanation of every weapon and piece of gear
- Statistics with runs and wins per floor, workday, character and upgrades bought, stored only on your own device
- Progress bar that shows when the bosses appear
- Daily shift with the same conditions for everyone and a result to copy
>>>>>>> f11835aa0501883234f2129f959222ae588d09ab

Open ideas are in the [backlog](planning/backlog.md), past decisions and measurements in [decisions.md](planning/decisions.md), larger ongoing work in [plan.md](planning/plan.md). The game shows what changed in each version under "What's new?" on the start screen. The complete list is in the [changelog](CHANGELOG.md), the [German version](CHANGELOG.de.md) contains only what players notice.

## Technology

HTML, CSS and JavaScript without libraries, split into ES modules under `src/`. Graphics are drawn with Canvas 2D, with WebGL post-processing at full effects, sounds with Web Audio. Saves are kept in the browser's `localStorage`. The fonts (Barlow, Barlow Condensed and Kalam) come into the build via [Fontsource](https://fontsource.org), so the game loads nothing from third-party servers.

| Location | Content |
|---|---|
| `index.html`, `src/style.css` | Page skeleton and styling |
| `src/main.js` | Entry point with the game loop |
| `src/state.js`, `src/save.js`, `src/settings.js` | State of the current run, save and settings |
| `src/lang/`, `src/i18n.js` | Game texts in German (`de.js`) and English (`en.js`), language choice |
| `src/data/` | Values for weapons, enemies, daily schedule, characters, shop and achievements, music tracks |
| `src/game/` | Game logic |
| `src/graphics/` | Figures and drawing |
| `src/ui/` | Screens and displays |
| `public/` | Manifest and icons of the installable app |
| `src/pwa.js`, `src/service-worker.js` | Offline use and notice about new versions |

The storage keys start with `cubicle-survivors-`.

Identifiers, file names, comments and documentation are in English. Many older comments are still in German and will be translated.

With `#test` at the end of the address, the game provides helper functions for testing under `window.test`.

## Developing

This requires [Node.js](https://nodejs.org) 22.12 or later. Opening `index.html` with a double click does not work, because browsers only load ES modules from a server.

- `npm install` sets up [Vite](https://vite.dev), [Prettier](https://prettier.io), [Playwright](https://playwright.dev) and the fonts, needed once.
- `npm run dev` starts the game locally and shows changes immediately.
- `npm run build` builds the finished page into `dist/`, `npm run preview` shows it. The service worker only runs there, it stays off during development.
- `npm run format` formats the code.

Every push is checked. On `main` the build is then published to GitHub Pages, but only if all checks have passed.

## Testing

- `node tests/check.js` checks important game rules in a few seconds, for example that the daily shift is the same for everyone.
- `npm run test:browser` builds the game and operates it in a real browser, in desktop and phone size: starting a run, levelling up, reloading, all screens in both languages (does text stick out, is it covered, too small or too pale?) as well as starting offline and updating the app. The browser for this is downloaded once with `npx playwright install chromium`.
- `node tests/simulation.js` measures the difficulty: a bot plays 40 workdays, and the output gives the share of runs won. `--rounds 100 --place server --bot random` changes the number of runs, the floor and the play style, further options are listed at the top of the file.

The two commands with `node` also work without `npm install`.

Individual simulation results vary a lot. To compare before and after a change, use at least 100 runs for each. The bot does not avoid the cables in the server room, so it does worse there than a human.
