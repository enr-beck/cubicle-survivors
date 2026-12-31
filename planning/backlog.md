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

- **Errands:** Small tasks appear on the map, such as taking a file to the copier within 40 seconds. They give a reason to move across the map on purpose.
- **Two players on one device:** One plays with the keyboard, the other with a controller. A good argument for Steam, but by far the most work.

## Spending money later in the game
Once the shop is empty, only the stakes for performance targets are left to spend money on. Suggestions by Claude that Enrico had added to the backlog on 2026-12-31.

- **Materials trader:** sells material for the tiers of the starting weapons for money. All amounts are first suggestions and have to be compared with the pay per run.
  - **Price by floor:** the first piece costs €160 for paper clips, €200 copper cable, €240 stainless steel, €280 parcel tape, €320 sealing wax, €360 gold leaf and €400 motor oil, with the same factors as the pay.
  - **Rising prices:** every piece bought doubles the price of that material only, for example €200, €400, €800 and €1,600 for copper cable. Every shift played halves it again, down to the first price.
  - **Limits:** only material the player has already found, so that nobody skips a floor. No golden stamps, they stay a reward for high stress.
- **Seminars per character:** every character can improve the special ability for money, so that it plays differently instead of just getting stronger. In German "Lehrgang", because the shop already has the upgrade "Training course" ("Fortbildung").
  - **Three levels:** the first recharges the ability 10% faster, the second makes it last a little longer or work a little better, the third brings the special effect from the table.
  - **Prices:** €500, €1,000 and €2,000, so €3,500 per character and €70,000 for all 20.
  - **Unlocking:** level 3 needs a win with the character, a reason to play others too.
  - **Daily shift:** they do not count there, like all purchases.
  - **Before building it:** the effects are first ideas. Each one has to be measured against the difficulty.

| Character | Ability | Special effect at level 3 |
|---|---|---|
| Office clerk | Work to rule | You no longer walk more slowly. |
| Intern | Can I join in? | For a few seconds afterwards, new paper clips fly to you as well. |
| Accountant | Cash audit | Enemies defeated meanwhile count twice for the pay, up to a limit. |
| Barista | Round of coffee | Standing in one of your own puddles heals slowly. |
| Department head | Delegating | Enemies defeated by others bring a little more experience. |
| Janitor | Locking up | Enemies that stand still take more damage. |
| IT colleague | Restart | Vanished projectiles strike their senders. |
| Apprentice | Out of here | Every roll shoves enemies aside. |
| Gardener | Rank growth | The vines poison whoever they hold. |
| Working student | Caffeine rush | Every enemy defeated meanwhile extends it a little, up to a limit. |
| Project manager | Top priority | If the target falls, the mark jumps to the next enemy. |
| Retiree | The good old days | Enemies that bump into each other while walking backwards take damage. |
| Developer | Undo | A copy stays at the place you left and lures enemies. |
| Building engineer | Air conditioning at full blast | Defeated frozen enemies burst and chill those next to them. |
| Cleaner | Caution, wet floor | Enemies that slide into furniture take damage. |
| Company doctor | Sick leave | Surplus healing stays as a reserve for a short time. |
| Security guard | Bag check | Dazzled enemies drop an extra paper clip now and then. |
| Receptionist | Please take a seat | When the waiting area closes, everyone still seated takes damage. |
| Sales rep | Sample case | You choose from two weapons instead of getting a random one. |
| Graphic designer | Eraser | Erases enemy projectiles too, and the path slows whoever crosses it. |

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
