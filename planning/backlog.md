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

## Better cards when levelling up
Enrico asked what can be done when the new characters bring more and more weapons and gear, and upgrades for what you already carry become less likely (2026-12-27). The ideas are from Claude, and Enrico wanted them in the backlog for now. None of them has been commissioned.

**How it is today:** The weights in `options` in `src/ui/offers.js` already balance out how many weapons there are. This is how often at least one of three cards improves something you carry. It is calculated from the weights with 13 pieces of gear, everything unlocked and nothing at level 5 yet, not measured in the game:

| You carry | 13 weapons | 17 weapons |
|---|---|---|
| only the starting weapon | 23% | 23% |
| two weapons, one piece of gear | 66% | 66% |
| three weapons, two pieces of gear | 86% | 85% |

So upgrades are mainly rare at the beginning. What does get harder with every addition is finding **one particular** item, such as the counterpart for a promotion.

**Ideas,** in the suggested order:
1. **Safe card:** One of the three cards always improves something you already carry, as long as that is possible.
2. **Matching gear:** The counterpart to your weapons comes about three times as often as other gear.
3. **Packing list:** Before the shift, you deselect a few weapons that should not be offered. This needs another screen, so it comes later if at all.

**Keep in mind:** The first two make the game somewhat easier. Measure before and after with the bot and compensate if a floor misses its [target](decisions.md#difficulty).

## More alternating bosses
In four floors two bosses take turns at 12:00, see [alternating bosses](decisions.md#alternating-bosses). Enrico wanted these four further ideas by Claude in the backlog (2026-12-27). None of them has been commissioned, names and attacks are suggestions. The final bosses stay as they are.

| Floor | Boss | Takes turns with | Attack |
|---|---|---|---|
| Open-plan office | The appraisal | Meeting, 15:00 | Asks questions, and you have to run to the right field in time |
| Archive | The giant moth | Rolling shelf, 12:00 | Eats the light until you only see its eyes |
| Executive floor | The management consultants | Paper shredder, 12:00 | Splits into two smaller consultants at half health, who heal each other |
| Car park | The tow truck | Pay station, 12:00 | Throws out a hook and pulls you in |

**Keep in mind:**
- `alternate` in the save holds one turn per floor. The open-plan office would have two pairs, so it would need one turn per boss.
- The parking attendant already calls a tow truck, the boss would need a look of its own or replace that attack.
- Each one needs an achievement, a portrait and texts in four languages, and the boss marathon grows with it.

## More characters
There are 17 characters, each with a starting weapon of their own. Two more ideas from Claude are open, Enrico wanted them in the backlog (2026-12-27). They have not been commissioned:

- **Company doctor:** The syringe harms enemies and heals you a little.
- **Security guard:** The flashlight dazzles enemies in a cone in front of you.

**Order:** only after the ideas for [better cards when levelling up](#better-cards-when-levelling-up), because every new weapon makes the selection larger. On the executive floor, the bot already wins less often with 17 weapons than with 13 (15% instead of 26%, see [decisions](decisions.md)). The cause is not known.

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
