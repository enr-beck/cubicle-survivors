# Backlog

Open ideas and things still to be checked. Implemented items are deleted here, decisions and measurements are in [decisions.md](decisions.md).

## New floors
Seven floors are intended, each with a special feature of its own in the room. More would probably only differ in looks. The three new ones are suggestions by Claude that Enrico had added to the backlog on 2026-12-26. The mail room and the archive were commissioned on the same day, the car park has not been yet.

| Position | Floor | Special feature | Final boss | Status |
|---|---|---|---|---|
| 1 | Open-plan office | easy start | Boss | done |
| 2 | Server room | live cables | Forced update | done |
| 3 | Canteen | slippery soup | Head cook | done |
| 4 | Mail room | conveyor belts carry the player and enemies along | Parcel sorting machine | finished, see [phase 003](phase-003-mail-room.md) |
| 5 | Basement archive | narrow aisles between shelves, little light | the forgotten archivist | playable, see [phase 004](phase-004-archive.md) |
| 6 | Executive floor | revolving doors and marble | Executive board | done |
| 7 | Underground car park | moving cars and barriers | The boss's company car | idea |

- **Underground car park as the finale:** The board is defeated, now it is only a matter of getting to the car and going home.
- **Closing credits:** Winning in the underground car park is followed by short closing credits with the real end of the workday.
- **Executive floor first:** It was built as the fourth floor. The mail room now lies before it, the archive follows.
- **Keep in mind when inserting:**
  - New floors go wherever they fit, not necessarily at the end. Unlocks and achievements may change with that (Enrico, 2026-12-26).
  - Pay and difficulty follow the new order and are adjusted and measured again.

## New enemies
Wanted is behaviour that does not exist yet. The times are rough suggestions.

| Enemy | Behaviour | From about |
|---|---|---|
| Internship report | thick stack of paper that gets smaller and faster with every hit | 11:00 |
| Swivel chair racer | takes a run-up and races straight ahead, bounces off furniture | 14:00 |
| Tax auditor | carries a shield of files and can only be hurt from behind or by puddles and plants | 15:00 |

Plus four more colleagues who, like the colleague with a cold and the micromanager, get in the way through their position:

| Colleague | Where | Behaviour |
|---|---|---|
| Works council member | everywhere | The first hit on enemies near them bounces off |
| Birthday colleague | Open-plan office | hands out pieces of cake that heal enemies. You can snatch them away |
| System administrator | Server room | closes off an aisle with barrier tape for a few seconds |
| Queue jumper | Canteen | takes a run-up and barges straight through, pushing other enemies aside |

- **Difficulty:** New enemies should replace existing ones instead of being added on top, otherwise the day gets harder.

## New bosses
The bosses of the executive floor are in [phase 002](phase-002-executive-floor.md).

| Boss | Where and when | Attacks |
|---|---|---|
| Coffee machine | Open-plan office, 12:00, alternating with the printer | hot puddles, jet of steam in a circle |

## New weapons
Every weapon gets a piece of gear, a super weapon, a character of its own and a task to unlock it.

| Weapon | Effect | Gear | Super weapon | Character |
|---|---|---|---|---|
| Fan | blows enemies away in a cone | Extension cord: stronger knockback | Air conditioning: briefly freezes enemies | Building services engineer |

| Weapon | Possible task to unlock it |
|---|---|
| Fan | win in the server room |

- **Order:** one weapon after the other, each measured with the bot.
- **Keep in mind:** The more weapons there are, the less often the matching gear turns up. Dismissing helps against that, but may not be enough with even more weapons.

## Status effects
Enemies can be stuck, scalded or confused. Matching weapons then deal extra damage, which makes combinations worthwhile. Like the workshop below, the idea comes from the comparison with [Soulstone Survivors](https://gog.com/game/soulstone_survivors), Enrico accepted them for the backlog on 2026-12-26. Being stuck is half there since the [sticky notes](decisions.md#sticky-notes): they slow enemies down, but no weapon benefits from it yet. The rest was planned together with them and is a suggestion by Claude, not commissioned yet:

| Status | Caused by | What it does | Extra damage from |
|---|---|---|---|
| Stuck | Sticky notes | slows down (done) | Stapler, Hole Punch |
| Scalded | Spilled Coffee | keeps burning for 2 seconds | Potted Plant, Laser Pointer |
| Confused | Mass Email | stumbles in a random direction for 1 second | Rubber Band, Office Chair |

- **Extra damage:** around 25%, the same for every pair. That is easy to remember and fits in one line on the card.
- **Bosses:** take the extra damage, but are neither slowed down nor confused. The sticky notes already work this way.
- **Display:** a small sign on the enemy and a different colour of the damage number.
- **Order:** first stuck, then the other two, each in its own pull request and measured on all floors. Every pair makes the game easier, so enemies probably have to be balanced again.

## Workshop for starting weapons
You build variants of your own starting weapon, for example a slow but powerful stapler.

## Shared leaderboard for the daily shift
So far, players compare themselves using the copied result text. A leaderboard would have to store the results centrally, so the game would need a server for the first time.

## More languages
Not now, but once the game content changes less, and at the latest before a [release on Steam](#release-on-steam). Suggested by Claude, Enrico accepted it for the backlog on 2026-12-26.

- **Order:** Spanish and French first, then Brazilian Portuguese. This is an assessment, not based on player numbers.
- **Why wait:** Each language is about 800 lines of text that have to keep up with every new weapon and boss.
- **Quality:** The game lives on office humour and puns, so a native speaker should read every translation.
- **Fonts:** Only the Latin subset is loaded, which should be enough for these three languages. Polish, Russian, Chinese or Japanese need more characters.
- **Changelog:** "What's new?" stays in English for further languages.
- **Already there:** The game starts in the preferred language of the browser as soon as a translation exists, see [language](decisions.md#language).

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

## Still to be checked
- **Sounds:** The volume of the sound effects has not been confirmed by ear yet. The music and the siren during the fire alarm are fine (Enrico, 2026-12-26).
- **Full screen:** Only tested in the automated browser. Check in a real one whether Escape pauses there and what happens when turning it on with the controller.
- **Phone:** Only the phone view in a desktop browser has been tested, no real device.
- **Monday and end of quarter:** There are only a few measured runs for these so far (see [difficulty](decisions.md#difficulty)).
- **Controller:** Playing with a real controller works (Enrico, 2026-12-26). Not tested on a Steam Deck. Also still open is whether the sound already starts after the first button press on the controller.
- **Speed:** With 300 enemies, computation and draw calls together take a good 2 ms per frame, with 600 about 4 ms (measured on 2026-12-26 in a browser without a graphics card). For 60 frames per second there are 16 ms available. Reinforcements never exceed about 410 enemies, and only in overtime at the end of quarter on the executive floor. How long a real graphics card needs for the output is still open.
