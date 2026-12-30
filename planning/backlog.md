# Backlog

Open ideas and things still to be checked. Implemented items are deleted here, decisions and measurements are in [decisions.md](decisions.md).

## New floors
Seven floors are intended, each with a special feature of its own in the room. More would probably only differ in looks. The three new ones are suggestions by Claude that Enrico had added to the backlog on 2026-12-26. All three were commissioned on the same day.

| Position | Floor | Special feature | Final boss | Status |
|---|---|---|---|---|
| 1 | Open-plan office | easy start | Boss | done |
| 2 | Server room | live cables | Forced update | done |
| 3 | Canteen | slippery soup | Head cook | done |
| 4 | Mail room | conveyor belts carry the player and enemies along | Parcel sorting machine | finished, see [phase 003](phase-003-mail-room.md) |
| 5 | Basement archive | narrow aisles between shelves, little light | the forgotten archivist | finished, see [phase 004](phase-004-archive.md) |
| 6 | Executive floor | revolving doors and marble | Executive board | done |
| 7 | Underground car park | moving cars and barriers | The boss's company car | finished, see [phase 005](phase-005-car-park.md) |

- **Underground car park as the finale:** The board is defeated, now it is only a matter of getting to the car and going home.
- **Executive floor first:** It was built as the fourth floor. The mail room now lies before it, the archive follows.
- **Keep in mind when inserting:**
  - New floors go wherever they fit, not necessarily at the end. Unlocks and achievements may change with that (Enrico, 2026-12-26).
  - Pay and difficulty follow the new order and are adjusted and measured again.

## More variety while playing
Suggestions by Claude that Enrico had added to the backlog on 2026-12-30. They change how a run plays instead of adding more weapons, characters or bosses.

- **Special ability per character:** Every character gets an ability of their own on a separate button, with a recharge time of about 45 seconds. The office clerk, barista, janitor, developer, receptionist and retiree have theirs, see [decisions](decisions.md#special-abilities). The others are ideas and have not been commissioned. Once everyone has one, all floors have to be measured again:

  | Character | Ability | Effect |
  |---|---|---|
  | Intern | Can I join in? | attracts all paper clips on the map |
  | Accountant | Cash audit | enemies nearby drop twice as much experience |
  | IT colleague | Restart | all weapons are loaded at once, projectiles vanish |
  | Department head | Delegating | enemies attack each other for 5 seconds |
  | Apprentice | Out of here | three dodge rolls in a row |
  | Gardener | Rank growth | vines hold all enemies nearby |
  | Working student | Caffeine rush | 5 seconds of continuous fire |
  | Project manager | Top priority | marks the strongest enemy, which takes far more damage |
  | Building engineer | Air conditioning at full blast | freezes enemies nearby |
  | Graphic designer | Eraser | clears a wide path in the walking direction |
  | Cleaner | Caution, wet floor | wet floor on which enemies slide away |
  | Company doctor | Sick leave | heals 30% and makes enemies nearby drowsy |
  | Security guard | Bag check | dazzles all enemies in the picture |
  | Sales rep | Sample case | a random other weapon for 10 seconds |
- **Errands:** Small tasks appear on the map, such as taking a file to the copier within 40 seconds. They give a reason to move across the map on purpose.
- **Two players on one device:** One plays with the keyboard, the other with a controller. A good argument for Steam, but by far the most work.

## Icons for small bonuses
Requested by Enrico for the backlog on 2026-12-30. Not commissioned yet.

The [small bonuses](decisions.md#small-bonuses) without a limit, such as Gold Star, Energy Bar and Four-Leaf Clover, should appear as small icons like weapons and gear, both during the run and when pausing. So far they only show up as part of the values.

- **During the run:** in the bar at the bottom left, next to weapons and gear.
- **When pausing:** as a group of their own next to weapons and gear.
- **Suggestions by Claude:** The number on the icon is how often the bonus was picked, and an explanation on hover or tap names its total effect. The sidebar when picking uses the same icons as the bar and could show them too.
- **Keep in mind:** There are seven of them, on top of all weapons and gear. The bar must still fit on a phone, and the numbers can get long because there is no limit.

## Stress picture on the start screen
Requested by Enrico for the backlog on 2026-12-30. Not commissioned yet.

The start screen should show the chosen character with the picture that depends on the highest stress level won with them, as on the cards in the HR office.

- **Already there:** the face on the character tile. It changes at stress 5 and at the highest level, see [portraits](decisions.md#portraits).
- **Still missing:** the office in the background that gets worse, and the stamp with the level. So far both are only on the cards in the HR office, the tile has a plain colour behind the character.
- **Keep in mind:** The tile is much smaller than a card, especially on a phone. Background and stamp must stay recognisable there and not cover the face.

## Own drawings for weapon variants
Suggestion by Claude that Enrico had added to the backlog on 2026-12-30. Not commissioned yet.

The 40 [workshop variants](decisions.md#workshop) use the drawing of the original weapon. Most only get another colour (`c` in `VARIANTS`), some are also drawn larger or smaller. The Cactus is therefore a yellowish potted plant. Each variant would get a drawing of its own that shows what it is.

- **Start with** the ones whose name promises a different object, for example Cactus, Ducklings and Cowbell. The others can follow step by step.
- **Without any colour of their own during a run:** the staples of the stapler, the puddles of the coffee and the confetti of the hole punch. Their variants differ there only in size or flight, so they need a look of their own too.
- **Where it shows:** in the workshop, on the level-up cards, in the equipment and during the run.
- **Keep in mind:** the golden weapon of tier III has to work with every new drawing. Values and difficulty stay the same.

## More languages
German, English, Spanish and French are in the game, see [language](decisions.md#language).

- **Proofreading:** Claude wrote the Spanish and French texts. The game lives on office humour and puns, so a native speaker should read both.
- **Next candidate:** Brazilian Portuguese. This is an assessment, not based on player numbers.
- **Fonts:** Only the Latin subset is loaded, which is enough for Portuguese. Polish, Russian, Chinese or Japanese need more characters.
- **Effort:** Each language is about 1,200 lines of text that have to keep up with every new weapon and boss.

## Release on Steam
Enrico may want to release the game on Steam later. Controller support and settings with full screen and resolution are already built in, the steps below have not been commissioned yet. The information dates from 2026-12-25.

**Technical recommendation:** stay with the web game and package it as a program with Electron. [Vampire Survivors](https://en.wikipedia.org/wiki/Vampire_Survivors) also started as a web game, with the Phaser framework, and [only switched to Unity in 2023](https://pcgamer.com/vampire-survivors-set-for-hefty-fps-boost-as-its-new-engine-finally-gets-a-release-date-its-like-a-completely-different-game), mainly for speed. A rebuild would affect almost all of the code, and the browser version, installable app and bot tests would be lost for the time being.

This would need rethinking in two cases:
- **Consoles:** A web game is probably difficult there, Godot or Unity would fit better. This is an assessment and has not been verified.
- **Stuttering with many enemies:** In that case, first move only the graphics output from Canvas 2D to WebGL.

**What the game still lacks,** in the suggested order:
1. **Packaging as a program** with Electron. For this, the [settings](decisions.md#settings) need to remember full screen and apply it at startup, offer a choice of window size and get a button to quit.
2. **Saves as a file** instead of in browser storage. Steam can sync such files [without any code of our own](https://partner.steamgames.com/doc/features/cloud) (Auto-Cloud).
3. **Steam achievements**, for example via [steamworks.js](https://www.npmjs.com/package/steamworks.js), which supports achievements and the Steam overlay in Electron

**What Steam requires:**
- **Fee:** [100 US dollars per game](https://partner.steamgames.com/doc/gettingstarted/appfee). Steam pays it back from 1,000 US dollars of revenue.
- **AI disclosure:** [Content created with AI](https://partner.steamgames.com/doc/gettingstarted/contentsurvey) must be disclosed, which applies to this game. According to [GamingOnLinux](https://gamingonlinux.com/2026/01/valve-tweak-steam-ai-disclosure-form-for-developers-to-clarify-its-for-content-consumed-by-players), since January 2026 this is about content that players see or hear, such as graphics, sound and texts, and not about tools used in development. Check again before the release.
- **Name:** There has been no [trademark check](decisions.md#name) yet. It should be done before selling the game.

**Repository:** it stays public for now and is only made private shortly before a sale (Enrico, 2026-12-27). What to expect then:
- **Game page:** With a free GitHub account, GitHub Pages [goes offline](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/managing-repository-settings/setting-repository-visibility) as soon as the repository is private. With [GitHub Pro](https://docs.github.com/en/get-started/learning-about-github/githubs-plans) it keeps running and stays public. On another host it would get a new address, and saves in the browser would not move along.
- **CI:** no longer free. The [monthly credit](https://docs.github.com/en/billing/concepts/product-billing/github-actions) is 12 US dollars on Free (roughly 2,000 minutes) and 18 on Pro (roughly 3,000). One run takes about 4 minutes. Once the credit is used up, CI and publishing stop unless a payment method is on file.
- **Stars:** all of them are lost.
- **Earlier copies:** Anyone who copied the code while it was public keeps the copy.
- **License and rights (assessment, not verified):** Without a license, others may only view the code and fork it on GitHub, so don't add an open source license. Protection may be weaker because much of the game was created with AI. Get legal advice on this before a sale.

## Still to be checked
- **Sounds:** The volume of the sound effects has not been confirmed by ear yet. The music and the siren during the fire alarm are fine (Enrico, 2026-12-26).
- **Full screen:** Only tested in the automated browser. Check in a real one whether Escape pauses there and what happens when turning it on with the controller.
- **Phone:** Only the phone view in a desktop browser has been tested, no real device.
- **Update after starting without a network on the iPhone:** In WebKit under Linux, a page that was started without a network found no new version in about one of five attempts until it was loaded again (2026-12-27). Loading it again always brought the new version, so little is lost. Whether a real iPhone does this too is not known.
- **Monday and end of quarter:** There are only a few measured runs for these so far (see [difficulty](decisions.md#difficulty)).
- **Controller:** Playing with a real controller works (Enrico, 2026-12-26). Not tested on a Steam Deck. Also still open is whether the sound already starts after the first button press on the controller.
- **Speed:** With 300 enemies, computation and draw calls together take a good 2 ms per frame, with 600 about 4 ms (measured on 2026-12-26 in a browser without a graphics card). For 60 frames per second there are 16 ms available. Reinforcements never exceed about 410 enemies, and only in overtime at the end of quarter on the executive floor. How long a real graphics card needs for the output is still open.
