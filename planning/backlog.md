# Backlog

Open ideas and things still to be checked. Implemented items are deleted here, decisions and measurements are in [decisions.md](decisions.md).

## Stress levels
In progress, commissioned by Enrico on 2026-12-26. To be merged after the first step of the executive floor. They should challenge saves with all upgrades again, "no stress" stays exactly as hard as today. Names and numbers are suggestions by Claude.

| Level | Name | Drawback, added to all previous ones |
|---|---|---|
| 1 | Out of coffee | 50% less healing |
| 2 | Pressure from above | enemies deal 40% more damage |
| 3 | Chair is stuck | dodge roll recharges in 9 instead of 6 seconds |
| 4 | Double-booked | a second boss at 12, 3 and 5 o'clock: two of the noon boss, noon and 3 o'clock boss together, 3 o'clock boss next to the final boss |
| 5 | Peak season | enemies have 50% more health, bosses keep their full thousands |

- **Name:** not "overtime", that already means playing on after the win.
- **Unlocking:** per floor. The first win there unlocks level 1, a win at the highest unlocked level the next one, on any workday.
- **Workdays:** stress combines with normal day, Monday and end of quarter. It is chosen below the workday and shown in the same tile on the title screen ("Monday, stress 2").
- **Pay:** 10% more per level, multiplied with floor and workday. Deliberately little, because buying all upgrades should not become faster.
- **Statistics:** counts rounds and wins per level. Daily shift: always without stress. Performance targets stay the same.
- **Target:** with all upgrades, level 5 at the end of the quarter should be about as hard as a normal day without purchases (50 to 60%).

First measurement with a prototype, smart bot, all upgrades, end of quarter, 40 rounds each (standard error up to 8 points):

| Level | Server room | Open-plan office |
|---|---|---|
| none | 40 of 40 | not measured |
| 2 | 37 of 40 | not measured |
| 4 | 27 of 40 | not measured |
| 5 | 21 of 40 | 25 of 40 |

## New floors
Seven floors are intended, each with a special feature of its own in the room. More would probably only differ in looks. The three new ones are suggestions by Claude that Enrico had added to the backlog on 2026-12-26. Building them has not been commissioned yet.

| Position | Floor | Special feature | Final boss | Status |
|---|---|---|---|---|
| 1 | Open-plan office | easy start | Boss | done |
| 2 | Server room | live cables | Forced update | done |
| 3 | Canteen | slippery soup | Head cook | done |
| 4 | Mail room | conveyor belts carry the player and enemies along | Parcel sorting machine | idea |
| 5 | Basement archive | narrow aisles between shelves, little light | the forgotten archivist | idea |
| 6 | Executive floor | revolving doors and marble | Executive board | in progress, see [phase 002](phase-002-executive-floor.md) |
| 7 | Underground car park | moving cars and barriers | The boss's company car | idea |

- **Underground car park as the finale:** The board is defeated, now it is only a matter of getting to the car and going home.
- **Closing credits:** Winning in the underground car park is followed by short closing credits with the real end of the workday.
- **Executive floor first:** It is being built now as the fourth floor. The mail room and archive can be inserted before it later.
- **Keep in mind when inserting:**
  - Nobody loses anything they have unlocked. Anyone who can already play the executive floor keeps it, even if it afterwards only opens by winning in the archive.
  - Pay and difficulty follow the new order and are adjusted and measured again.

## Finer graphics
Figures, furniture and floors are finished on all floors, see [decisions.md](decisions.md). Open:
- **Movement:** more in-between frames when walking, blinking, bobbing hair and bags
- **Muzzle flashes** for the stapler and foam blaster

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
| Sticky notes | stick to enemies, slow them down and then burst | Highlighter: more critical hits | Paper chaos: spreads to neighbours | Project manager |
| Fan | blows enemies away in a cone | Extension cord: stronger knockback | Air conditioning: briefly freezes enemies | Building services engineer |

| Weapon | Possible task to unlock it |
|---|---|
| Sticky notes | bring three pieces of gear to level 5 |
| Fan | win in the server room |

- **Order:** one weapon after the other, each measured with the bot.
- **Keep in mind:** The more weapons there are, the less often the matching gear turns up. Dismissing helps against that, but may not be enough with even more weapons.

## Boss marathon
A mode of its own in which only bosses come, one after the other. There are already nine, the executive floor brings more. Like the two that follow, the idea comes from the comparison with [Soulstone Survivors](https://gog.com/game/soulstone_survivors), Enrico accepted them for the backlog on 2026-12-26.

## Status effects
Enemies can be scalded, stuck or confused. Matching weapons then deal extra damage, which makes combinations worthwhile. Getting stuck overlaps with the sticky notes under [New weapons](#new-weapons), so plan both together.

## Workshop for starting weapons
You build variants of your own starting weapon, for example a slow but powerful stapler.

## Shared leaderboard for the daily shift
So far, players compare themselves using the copied result text. A leaderboard would have to store the results centrally, so the game would need a server for the first time.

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

## Upgrade for the dodge roll
A permanent upgrade in the office shop could shorten the recharge time of the [dodge roll](decisions.md#dodge-roll). Measure first, because anyone who has bought everything already has it easy.

## Still to be checked
- **Sounds:** The volume of the music and the effects have not been tuned by ear yet, especially the siren during the fire alarm.
- **Full screen:** Only tested in the automated browser. Check in a real one whether Escape pauses there and what happens when turning it on with the controller.
- **Phone:** Only the phone view in a desktop browser has been tested, no real device.
- **Monday and end of quarter:** There are only a few measured runs for these so far (see [difficulty](decisions.md#difficulty)).
- **Controller:** Only tested with a simulated controller, no real device and no Steam Deck. While doing so, also listen for whether the sound already starts after the first button press on the controller.
- **Speed:** With 300 enemies, computation and draw calls together take a good 2 ms per frame, with 600 about 4 ms (measured on 2026-12-26 in a browser without a graphics card). For 60 frames per second there are 16 ms available. Reinforcements never exceed about 310 enemies. How long a real graphics card needs for the output is still open.
