# CLAUDE.md

**Feierabend: Cubicle Survivors** is a survivors game set in an office. It runs in the browser with Canvas 2D and Web Audio. Only the leaderboard of the daily shift has a server, in `server/`, the game works without it. See `README.md` for an overview and the technical side.

**Read before making suggestions or adding content:** `planning/backlog.md` with open ideas and `planning/decisions.md` with decisions made and reference values for difficulty.

## Language
- **English:** file names, comments, test names and messages, and all identifiers in the code, meaning functions, variables, CSS classes, element IDs, internal IDs, save fields and test options.
- **English:** all Markdown files, commit messages, and pull request titles and descriptions. The only exception is `CHANGELOG.de.md`, because the game shows it to German players.
- **German, English, Spanish and French:** all game texts, one file per language in `src/lang/`. In documentation, use the names from `en.ts`.

## Files
- `index.html`: page skeleton, `src/style.css`: styling
- `src/main.ts`: entry point with the game loop
- `src/types.ts`: types shared by all modules: names, data, save and everything in `game`. `src/ambient.d.ts`: stricter types for `JSON.parse` and `Object.keys`
- `src/state.ts`: `game`, the mutable state of the current run, shared by all modules
- `src/save.ts`: load and store the save
- `src/settings.ts`: load and store the settings of the device, the screen for them is `src/ui/settings.ts`
- `src/canvas.ts`, `src/input.ts`, `src/controls.ts`, `src/gamepad.ts`, `src/sound.ts`, `src/util.ts`: canvas, walking direction, keyboard and buttons, controller, sound, helpers
- `src/music.ts`: turns the tracks from `src/data/music.ts` into sound and switches between them during a run
- `src/changelog.ts`: parses `CHANGELOG.md` and `CHANGELOG.de.md` for "What's new?" in the game and knows which versions are unread, the screen for it is `src/ui/changelog.ts`
- `src/lang/`: all game texts, `de.ts`, `en.ts`, `es.ts` and `fr.ts` with the same structure, the type `Texts` comes from `de.ts`, `src/i18n.ts`: language choice, numbers, money and dates
- `src/data/`: weapons, enemies, daily schedule, floors, characters, shop, outfits, floor coverings, companions, performance targets, limits for the statistics, music tracks, achievements and what enemies break into (`debris.ts`), as plain data
- `src/game/`: game logic, `update.ts` is one time step
- `src/game/mailroom.ts`: conveyor belts, parcel chutes and the parcel sorting machine, `src/game/mailroom-bosses.ts`: pneumatic tube, forklift (`FORKLIFT`) and guard dog
- `src/game/archive.ts`: lamps with motion detectors and the forgotten archivist, `src/game/archive-bosses.ts`: rolling shelf, giant moth (`MOTH`) and data protection officer, `src/graphics/gloom.ts`: darkness of the archive
- `src/game/executive.ts`, `src/game/executive-bosses.ts`, `src/game/board.ts`: marble and revolving doors, paper shredder, management consultants (`CONSULTANCY` in `src/data/foes.ts`) and golf cart, the executive board
- `src/game/carpark.ts`: car park with moving cars, barriers and the boss's company car, values in `TRAFFIC` there and `COMPANY_CAR` in `src/data/foes.ts`, `src/game/carpark-bosses.ts`: pay station, tow truck (`WRECKER`) and parking attendant
- `src/game/office-bosses.ts`: coffee machine and appraisal, values in `COFFEE` and `APPRAISAL` in `src/data/foes.ts`
- `src/game/server-bosses.ts`: server cabinet, cable tangle (`TANGLE`) and hacker, `src/game/canteen-bosses.ts`: dishwasher, vending machine (`VENDING`) and queue
- `src/game/colleagues.ts`: colleagues with a behaviour of their own, from the sneeze to the queue jumper, values in `src/data/foes.ts`
- `src/game/sticky.ts`: sticky notes, values in `STICKY` in `src/data/weapons.ts`
- `src/game/fan.ts`: gusts of the fan and frozen enemies, values in `FAN` in `src/data/weapons.ts`
- `src/game/duck.ts`: rubber ducks that hunt on their own, values in `DUCK` in `src/data/weapons.ts`
- `src/game/paint.ts`: trail of the graphics pen and the loops of the fill tool, values in `PAINT` in `src/data/weapons.ts`
- `src/game/looks.ts`: buying, earning and choosing looks. Draw a weapon only in the colour from `weaponTint`, its shots in that from `shotTint` or `shotColor`, so that gold works for it
- `src/game/companion.ts`: companions that walk behind the player, only for show. What comes with an achievement instead of a price has `by` in `src/data/looks.ts`
- `src/game/mop.ts`: swings of the mop and the wet floor behind the floor polisher, values in `MOP`, `src/game/bell.ts`: desk bells that lure enemies, values in `BELL`, both in `src/data/weapons.ts`
- `src/game/syringe.ts`: syringes that heal and the splashing vaccine of the jet injector, values in `SYRINGE`, `src/game/flashlight.ts`: cone of the flashlight and dazzled enemies, values in `LIGHT`, both in `src/data/weapons.ts`
- `src/game/typewriter.ts`: typewriters that shoot letters and the paper strip of the teleprinter, values in `TYPE` in `src/data/weapons.ts`
- `src/game/variants.ts`: workshop with variants of the starting weapon, values in `VARIANTS` in `src/data/weapons.ts`, the screen for it is `src/ui/workshop.ts`. During a run, read the values of a weapon only through `weaponLevel`
- `src/game/materials.ts`: find spots and what bosses leave behind, values in `src/data/materials.ts`, the list in the HR office is `src/ui/materials.ts`
- `src/game/trader.ts`: materials trader with prices that rise with every piece and fall with every run, values in `TRADER` in `src/data/materials.ts`
- `src/game/tiers.ts`: tiers of the starting weapons, values in `TIERS` in `src/data/materials.ts`, the screen for it is `src/ui/tiers.ts`. Pauses that are the same at every level are read through `weaponPause`
- `src/game/specials.ts`: effects of the highest tier, one per starting weapon, values in `SPECIALS` in `src/data/materials.ts`
- `src/game/status.ts`: status effects of the enemies, values in `STATUS` in `src/data/weapons.ts`
- `src/game/roll.ts`: dodge roll, values in `ROLL` in `src/data/days.ts`
- `src/game/ability.ts`: special abilities, one per character on a button of its own, values in `src/data/abilities.ts`. What a new one needs: values, an icon, a name and text in all four languages, its effect there and, if the bot should save it for a certain moment, an entry in `moments` in `tests/bot.ts`. Weapons in use during a run are read through `armed`, which includes the one from the sample case of the sales rep
- `src/game/seminars.ts`: seminars that improve the special ability of a character, values in `src/data/seminars.ts`, the screen for it is `src/ui/seminars.ts`. During a run, read the values of an ability only through `skill`, and those of the special effect of level 3 through `mastered`. A new character needs an entry in `BETTER` and in `SPECIAL` and texts for them in all four languages
- `src/game/packing.ts`: packing list with the weapons that are not offered, values in `PACKING` in `src/data/weapons.ts`, the screen for it is `src/ui/packing.ts`
- `src/game/stress.ts`: stress levels, unlocking and texts, values in `STRESS` in `src/data/days.ts`. `src/game/overload.ts`: elite enemies and rings of letters from stress 6 on, values in `ELITE` and `LETTERS` there
- `src/game/milestones.ts`: achievements that look at a whole run or at several runs, limits next to `ACHIEVEMENTS` in `src/data/career.ts`
- `src/game/requests.ts`: requests of the boss on the phone, values in `src/data/requests.ts`, texts about them in `src/game/request-texts.ts`, the screen for it is `src/ui/call.ts`. What a running request changes is read through `demand`
- `src/game/quips.ts`: what the characters say on special occasions, only for show, values in `src/data/quips.ts`, lines under `quips` in `src/lang/`. A new character needs three lines per occasion in all four languages
- `src/game/marathon.ts`: boss marathon, values in `MARATHON` in `src/data/days.ts`
- `src/game/week.ts`: work week with five short days, values in `WEEK` in `src/data/days.ts`, the screens are `src/ui/week.ts` and `src/ui/evening.ts`. Days there are shorter: rules read the time of day through `dayTime`, how tough enemies are through `workTime` and the clock through `clockTime`, never through `game.T`. `src/game/pay.ts`: what a run pays
- `src/graphics/`: figures (`art.ts`), outfits (`outfits.ts`), large portraits of the characters (`portraits.ts`) and bosses (`boss-portraits.ts`), the background of the characters that gets worse with stress (`stress-scene.ts`), pictures of the stress levels in the tab Workday (`stress-cards.ts`), pictures for achievements and events (`badges.ts`), mementos of bosses for the shelf on the start screen (`mementos.ts`), floor coverings to buy (`floors.ts`), grounds of the workplaces (`ground.ts`), structure shared by both (`texture.ts`), puddles (`puddles.ts`), the preview for the looks in the HR office (`mirror.ts`), title picture (`title.ts`), small items on the floor (`decor.ts`), light, glow, trails and particles (`effects.ts`, can be turned off via `level.ts`), daylight that follows the clock (`daylight.ts`), entrance of a super weapon (`promotion.ts`), arrows at the edge of the picture (`arrows.ts`), post-processing with WebGL (`post.ts`) and drawing (`render.ts`)
- `src/graphics/variant-art.ts`: drawings of the weapon variants, each under the id of the variant, and of what they shoot. Get the drawing of a weapon only through `weaponDrawing` or, before a run, `chosenDrawing`, and that of its shots through `shotDrawing`
- `src/graphics/motion.ts`: walking cycle, blinking and swinging, shared by all figures
- `src/graphics/types.ts`: types shared by the drawings, such as `Paint` for a drawing and `Figure` for its size and drawing
- `src/ui/`: screens and displays, `tiles.ts` the picture cards of the start screen, `team.ts` the choice of the character with the details of the one shown (`shownCharacter`, not always the selected one), `character-picture.ts` the portrait with background and stamp for the highest stress level won, `controls-help.ts` the screen for the controls
- `src/leaderboard.ts`: connection to the leaderboard, `src/ui/ranking.ts`: its screen, `src/ui/legal.ts`: privacy notice and imprint. All of it is hidden unless the build has `VITE_LEADERBOARD_URL`
- `src/ui/credits.ts`: closing credits after a win in the car park, times in `CREDITS`, `src/graphics/drive.ts`: the drive home behind them
- `src/pwa.ts`, `src/service-worker.ts`: installable app, offline use and updates. The service worker has its own type check in `tsconfig.worker.json`. `vite.config.ts` translates the service worker during the build, inserts the file list and puts the licenses of the fonts into `licenses/fonts.txt`
- `src/transfer.ts`: the whole save as one text, for the link from the old address and as a code for other devices, the screen for the code is `src/ui/transfer.ts`. A new storage key goes into its lists
- `src/address.ts`: address of the game and the save in the link from the old one, `src/arrival.ts`: takes it over, has to stay the first import of `src/main.ts`, `src/move/`: page at the old address, built by `vite.move.config.ts` into `dist-move/`
- `deploy/`: setup and publishing of the game on the server, `tests/deploy.ts` checks it. No scripts within a page, the server blocks them
- `public/`: manifest and app icons, copied into the build unchanged
- `public/softcap-splash.js`: animated logo of Soft Cap Games before the start screen, once per session and never in a controlled browser (tests, screenshots)
- `public/logo/`: logo of Soft Cap Games on the start screen, light on the clipboard and the sticker on the desk, unchanged copies from [soft-cap-brand](https://github.com/enr-beck/soft-cap-brand)
- `scripts/website.ts`, `scripts/website-texts.ts`: pictures and texts for the page about the game on softcapgames.com, see "Page on softcapgames.com". `scripts/check-website-texts.ts` reminds of the texts in every pull request, run by `.github/workflows/website-texts.yml`
- `docs/images/`: pictures for the README, not part of the game and not included in the build
- `src/game/points.js`: points of the daily shift, used by the game and by the leaderboard
- `server/`: leaderboard for the daily shift, a Node service without libraries, see `server/README.md`. `.github/workflows/deploy-leaderboard.yml` deploys it from `main`, `.github/workflows/monitor-leaderboard.yml` watches it, `tests/server.ts` checks it
- `tests/check.ts`: fast checks of the game rules. For the bot's full workdays it starts `tests/day.ts` in a separate process per floor
- `tests/simulation.ts`: measures difficulty, using the bot from `tests/bot.ts`
- `tests/endurance.ts`: the bot plays every character on every floor at every stress level and looks for crashes, invalid values and runs that never end, `tests/difficulty.ts`: compares measured win rates with the targets in `tests/targets.ts`. Both run every night in `.github/workflows/nightly.yml`
- `tests/environment.ts`: loads the game in Node, with stand-ins for screen, sound and storage
- `tests/browser/`: Playwright tests for the build in a real browser, in desktop and phone size (`playwright.config.ts`). At night they also run in Firefox and WebKit, and `tests/live/` opens the published game (`playwright.nightly.config.ts`)

Vite builds the game into `dist/`. `.github/workflows/ci.yml` checks every push that changes more than Markdown files (the two changelogs count, the game shows them) and, on `main`, publishes exactly the build that was checked, see "Publishing" in `README.md`. The game itself uses no libraries.

The tests control the game through `window.test` (only with `#test` in the address). If you rename something there, adjust the tests too.

## Rules
- **TypeScript:** game, tests and configuration are TypeScript, the decisions are in `planning/phase-009-typescript.md`. Import with the real ending, `.ts` or `.js`, because Node loads the files directly. No `any`, `@ts-ignore`, `enum` or `namespace`, exceptions only as `@ts-expect-error` with a reason. Everything read from storage or the network is `unknown` until it has been checked. No additional objects or checks in drawing code only for the types.
- **`server/` and `src/game/points.js` stay JavaScript,** because the server loads them directly with Node. The types for `points.js` are in `points.d.ts`, change both together.
- **New entry in `src/data/`:** the names of weapons, enemies and so on are derived from the tables there, a name that does not exist fails the type check. Every new enemy also needs an entry in `DEBRIS`.
- **New value in `game` or on an enemy:** add it to `src/types.ts` too.
- **State belongs in `game`** if more than one module changes it. Imported variables cannot be reassigned.
- **Rules never depend on the camera:** code in `src/game/` uses `field()` from `src/canvas.ts`, only drawing uses `vis()`.
- **No game text outside `src/lang/`,** except for the two changelogs. Always add new texts in all four languages, and fixed labels in `index.html` via `data-text` and `data-label`. Read texts from `texts` only when displaying them and don't store them, otherwise they stay in the old language after switching.
- **Modules must not import each other in a circle.**
- **No backward compatibility until the next minor version** (Enrico, 2026-12-26). Save fields, ids, prices and the daily shift may simply change, without converting older saves and without start dates. If something in a current save gets lost, say so in the pull request. Loading must still only discard broken or unknown values, never fail on them.
- **The daily shift is the same for everyone.** Character, floor, workday, events and upgrade offers depend only on the date. Randomness for them comes from `seededRandom`, never from `Math.random`. Enemies may appear at random.
- **Shop purchases don't count in the daily shift**, but all weapons are available there.
- **Stakes for performance targets** are deducted when clocking in and settled only once, at the first end of the run.
- **New game rule, new check** in `tests/check.ts`.

## Checking
- **After every change to the game or the tests:** `npm run typecheck`, `node tests/check.ts` (a few seconds) and `npm run format`. After changes to `server/`, `node tests/server.ts` as well, `npm test` runs both. CI then checks the formatting, the types, the game rules and the build in the browser.
- **After changes to enemies, weapons, upgrades or events:** measure the difficulty before and after, for example with `node tests/simulation.ts --rounds 100`, and compare it with the reference values in `planning/decisions.md`. Every floor has a target there that it should keep, a new target also goes into `tests/targets.ts`. 40 runs take about a minute, small differences are chance.
- **After changes to visuals or controls:** look at it in the browser with `npm run dev`, also in phone size with touch. Then run `npm run test:browser` (about 20 seconds), once preceded by `npx playwright install chromium`.
- **New screen:** add it to the test "All screens are readable" in `tests/browser/game.spec.ts`. The leaderboard and the privacy notice need the service and have `tests/browser/ranking.spec.ts` for it.
- **After changes to the service worker:** run `npm run test:browser` and look at it with `npm run build` and `npm run preview`, it is off during development.

## Page on softcapgames.com
The website shows a page about the game. Everything on it comes from here: `scripts/website-texts.ts` has the texts, `scripts/website.ts` takes the pictures. CI publishes both with the game, and the website fetches them every night.

If a change makes these texts wrong or adds something players should know before they start, change them in the same pull request, in German and English. Take numbers from the data instead of writing them down. After changes to the start screen, the HR office or the bot, run `npm run website` and look at the pictures.

**Reminder in pull requests:** A new entry under "Added" that is not marked "(for development)" turns the check "Website texts" red, unless `scripts/website-texts.ts` is changed too. Then read that file, all of it, and compare it with the change. If something in it is now wrong or missing, change it. Only if everything still fits, put this line into the description of the pull request, on a line of its own and with the real reason in at least two words. The check runs again by itself after that:

```
Website texts: not affected, because <reason>
```

## Planning
`planning/` contains `backlog.md`, `decisions.md` and, since the canteen, `plan.md` with the phase files. Further files are only created when they are needed:
- **`phase-NNN-<topic>.md`:** only if a piece of work needs several pull requests or decisions from Enrico beforehand, for example for a new floor. Otherwise the backlog entry is enough.
- **`plan.md`:** short overview of the phases, together with the first phase file.
- **`learnings.md`:** with the first insight that affects later work and is not in code, tests or `decisions.md`.

## Way of working
- Fetch the current `main` before starting, people also push there directly.
- **Branches always have a descriptive name under `claude/`, `feature/` or `fix/`** (Enrico, 2026-12-27), for example `feature/leaderboard-service`, no generated ones.
- Make changes as a pull request with one topic. Set at least one fitting, existing label. If none fits, ask instead of creating one.
- **Changes to Markdown files only** go directly to `main`, without a pull request and without a changelog entry (Enrico, 2026-12-26).
- **Version and changelog:** Every pull request gets its own entry at the top of `CHANGELOG.md` with the next patch version (`0.1.26` → `0.1.27`), as in forge-table and quadrant-reign. The heading is `## [0.1.27] - 2026-12-25 22:52 UTC - Short title`: the time is when you write the entry, in UTC (`date -u '+%F %H:%M'`), and the title names in a few words what matters most in it. The game shows it in the player's time zone. Anything players don't notice ends with "(for development)". A new minor version only if Enrico asks for it. The number appears only in the changelogs, not in `package.json`.
- **German changelog:** The game shows the entries under "What's new?". Anything players notice therefore also goes into `CHANGELOG.de.md` in German, with the same version, the same time, a German title and the same number of entries per group (Neu, Geändert, Behoben, Entfernt for Added, Changed, Fixed, Removed), without a link to the pull request. Entries marked "(for development)" are left out there.
- **Pictures in the changelog:** Big new things such as characters, bosses, enemies or floors show one or two pictures next to the title. For them, put `<!-- pictures: character cleaner, boss hacker -->` directly below the heading, only in `CHANGELOG.md`. Kinds are `character`, `boss`, `place` and `icon` (any drawing from `src/graphics/art.ts`, for example enemies and weapons).
- **Highlights:** Big new things get `<!-- highlight -->` directly below the heading, above the pictures and only in `CHANGELOG.md`: new content or ways to play, but no fixes, balancing, small conveniences or anything about the intro. softcapgames.com shows the newest three with their title and first entry, so that entry has to make sense on its own.
- `tests/check.ts` checks headings and pictures and reports differences between the two files.
- **Several open pull requests:** Write the entry as the last step, with the next free number after the current `main`. Whoever is merged first keeps their number. The others then fetch `main`, leave other entries unchanged and put their own above them with a new number and a new time. Don't reserve numbers of other open pull requests, there should be no gaps.
- Keep `README.md` and `planning/` up to date in the same pull request: delete implemented ideas from the backlog, add new decisions and measurements to `decisions.md`.
