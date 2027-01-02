# Decisions

Decisions made and measurements of the difficulty. Open ideas are in [backlog.md](backlog.md).

## Genre and theme
A survivors game, because it runs in the browser without a server, works with keyboard and touch and is easy to extend. For the theme, the office nightmare won over a deep-sea variant.

## Difficulty
Every floor should be harder than the one before, so that the upper ones really need upgrades (Enrico, 2026-12-26). The targets are for the smart bot on a normal day without shop purchases. After every change to enemies, weapons or events, it is measured again. New weapons are matched to the strength of the existing ones.

With special abilities, 100 runs each on a normal day without shop purchases, smart bot, office clerk (2026-12-31, standard error 4 to 5 percentage points):

| Place | Target | Before | Adjusted | Damage (before) | Enemy health (before) |
|---|---|---|---|---|---|
| Open-plan office | 50% | 48% | unchanged | 1.3 | 1.18 |
| Server room | 40% | 57% | 38% | 1.3 | 0.99 (0.92) |
| Canteen | 30% | 36% | 27% | 1.6 (1.45) | 1.18 |
| Mail room | 25% | 33% | 30% | 1.86 (1.78) | 1.18 |
| Archive | 24% | 27% | 28% | 1.86 (1.78) | 0.9 |
| Executive floor | 20 to 25% | 28% | 22% | 1.91 (1.85) | 1.18 |
| Car park | 18% | 16% | unchanged | 2.02 | 1.18 |

- **Server room through health:** Damage and number cannot go above those of the canteen or below those of the office. With health 1.05 the bot won only 31 of 100.
- **Archive follows the mail room,** see below. The difference of 27 and 28% is chance.
- **Stress 5** with all upgrades: server room 44 of 100 (target 40%), canteen 33 of 100 (30%). The other floors and stress 8 and 10 have not been measured with abilities, the nightly run does that.
- **The bot uses the ability by default** in `tests/simulation.ts`, `--ability off` turns that off.

The win rates before that, without abilities, 640 runs each with version 0.1.164, are under [Even levels, measured](#even-levels-measured). Win rates without shop purchases, 100 runs each with version 0.1.156, so with the five newest status effects and critical damage (2026-12-27). Damage and number are those of the table below:

| Open-plan office | Server room | Canteen | Mail room | Archive | Executive floor | Car park |
|---|---|---|---|---|---|---|
| 47% | 42% | 29% | 26% | 22% | 20% | 18% |

- **Open-plan office:** it had become too easy with 62 of 100. Damage and number cannot go above those of the server room, so its enemies now have 18 instead of 8% more health (`foeHp` in `ROLL`), as in the canteen.

The adjustment before that: win rates without shop purchases, with all 19 weapons unlocked and all alternating bosses, measured on 2026-12-27 with the smart bot and the office clerk, 100 runs each (standard error about 4 to 5 percentage points):

| Place | Target | Won | Before, 17 weapons | Damage (before) | Number (before) |
|---|---|---|---|---|---|
| Open-plan office | 50% | 50% | 60% | 1.3 (1.08) | 1.32 (1.2) |
| Server room | 40% | 35% | 45% | 1.3 (1.08) | 1.32 (1.2) |
| Canteen | 30% | 30% | 46% | 1.45 (1.15) | 1.38 (1.25) |
| Mail room | 25% | 27% | 41% | 1.78 (1.37) | 1.47 (1.32) |
| Archive | 24% | 22% | 26% | 1.78 (1.37) | 1.47 (1.32) |
| Executive floor | 20 to 25% | 23% | 34% | 1.85 (1.52) | 1.48 (1.4) |
| Car park | 18% | 18% | 28% | 2.02 (1.66) | 1.51 (1.4) |

- **Why:** The [cards when levelling up](#cards-when-levelling-up) had made every floor easier. Enrico agreed to adjust all of them (2026-12-27). The win rates before are from that section, without the newer alternating bosses.
- **Syringe and flashlight made it easier again:** With values that matched the targets for 17 weapons, the bot won more often with 19: canteen 54 instead of 32 of 100, mail room 45 instead of 29, office 58 instead of 48 (96 of 200), server room 48 instead of 40, car park 24 instead of 18, executive floor 28 instead of 25, archive 23 instead of 21. So measure all floors after new weapons.
- **Archive:** Damage times number must not be lower than on the floor before (`tests/check.ts`), so it follows the mail room. To balance that, its enemies no longer have 18% more health (`foeHp` in `ROLL`), as in the server room.
- **Server room slightly below its target:** 35% is within what chance explains. It has the same values as the open-plan office and cannot get easier through damage and number without that floor getting easier too.
- **First run gets harder too** (`--weapons start`, office): 19 of 60 (32%), with the values before it was 25 of 60 (42%). Before the new cards it was 31%.
- **Lost runs end earlier:** From the canteen on, the median length of a run is now 4:15 to 5:00.
- **Not measured:** Monday and the end of quarter without stress. Their factors come on top, so they got harder as well. The [stress levels](#targets-for-stress-5-and-8) have targets of their own.

Older measurements, before the new cards:

- **All floors measured again:** 320 runs each on 2026-12-26, the first column before the fan and the new enemies, the second with both (versions 0.1.99 and 0.1.102):

  | Place | Target | 0.1.99 | 0.1.102 |
  |---|---|---|---|
  | Open-plan office | 50% | 168 (53%) | 187 (58%) |
  | Server room | 40% | 133 (42%) | 112 (35%) |
  | Canteen | 30% | 111 (35%) | 94 (29%) |
  | Mail room | 25% | 86 (27%) | 76 (24%) |
  | Archive | 24% | 61 (19%) | 65 (20%) |
  | Executive floor | 20 to 25% | 86 (27%) | 64 (20%) |
  | Car park | 18% | 60 (19%) | 56 (18%) |

  Another 160 runs in the open-plan office with both gave 86 wins, together that is 273 of 480 (57%). So only the open-plan office was adjusted: with number 1.2 instead of 1.1 it is 166 of 320 (52%).
- **No room left in the open-plan office:** damage and number were then the same as in the server room, and no floor may have less of either than the one before (`tests/check.ts`). Damage 1.15 with number 1.12 gave 155 of 320 (48%), but would need more damage in the server room too, which may already be slightly too hard. Whoever wants to make the office harder has to change both floors.
- **First run after that** (`--weapons start`): 50 of 160 (31%), with the values before it was 61 of 160 (38%). The difference can be chance.
- **Server room easier again:** Another 320 runs gave 102 wins, together that is 214 of 640 (33%) instead of 40%. Damage and number cannot go down, they are already the same as in the open-plan office. So enemies there no longer have the 8% more health that balances the dodge roll (`foeHp` in `ROLL`), with that it is 130 of 320 (41%). Fewer virus mails, none in place of the internship report, gave 117 of 320 (37%). The bot does not see the cables, people may find the floor easier than it does.
- **Car park, first measurement:** With the values of the executive floor (damage 1.52, number 1.4) the bot won 41 of 160 (26%), the target is 18%. Printer, meeting and the enemies are still those of the office, so nothing is adjusted until its own bosses are in. The bot sees moving cars and all attacks of the company car.
- **Car park with its own bosses:** With the same values the bot won 29 of 160 (18%), exactly the target, so nothing was adjusted. It walks to the open side of the gate and dodges coins, wheel clamps and the tow truck, but it never stands still, so "No stopping" cannot hurt it.
- **Car park with its own enemies:** They have the same values as those of the office. With damage 1.52 the bot won 84 of 320 (26%), so the 18% of the measurement before were probably chance, and the floor was no harder than the executive floor. With damage 1.6 it was 75 of 320 (23%), with the current 1.66 it is 58 of 320 (18%). With stress 5, all upgrades and the end of quarter it won 6 of 60.
- **Executive floor measured again:** Until version 0.1.81 the bot could not see the board's price line and red pencil, although this file said so, because `test.s` in `src/main.ts` did not pass them on. The 21% of the first measurement came from that. With them it won 59 of 160 (37%) with damage 1.22 and number 1.32, more often than in the canteen. With damage 1.32 and 1.35 and number 1.36 it was 39 and 53 of 160.
- **Mail room with its own bosses:** The meeting had called helpers, the guard dog comes alone. With the values of step 1 (damage 1.2, number 1.28) and a slower dog the bot therefore won 62 of 160 (39%). With damage 1.32 and number 1.32 it was 93 of 320 (29%), with the current 1.37 it is 80 of 320. Its own enemies have the same values as those of the office and change nothing.
- **Archive, first measurement:** With shelves 280 pixels long the bot won only 14 of 160 (9%), because it kept getting stuck on them. With 220 pixels it was 30 of 160 (19%), and with slightly less damage and fewer enemies (1.37 and 1.32, as in the mail room) 29 of 160 (18%). The target is 24%. The bot does not notice the darkness.
- **Archive with its own bosses:** With the same values the bot won 40 of 160 (25%), so nothing was adjusted. With the status effects from version 0.1.90 it was 39 of 160 (24%). It walks to the gaps in the shelf walls and into the circle of the deletion deadline.
- **Archive with its own enemies:** They have the same values as those of the office. Still, 320 runs gave only 62 wins (19%), together with the 160 before it is 101 of 480 (21%). With damage 1.32 it was 71 of 320 (22%), a difference that can be chance. So the damage stays, also because no floor should deal less than the one before (`tests/check.ts`). If the archive turns out too hard for people, 1.32 is the first thing to try. Measured at the same time: mail room 48 of 160 (30%), executive floor 37 of 160 (23%). So the bot finds the archive about as hard as the executive floor. With 160 to 320 runs the order of the two cannot be shown.
- **Where the values are:** `dm` and `count` per floor in `PLACES` in `src/data/days.ts`. They also apply in the daily shift. `dm` covers all damage to the player, including bosses, cables and trays.
- **More enemies, same experience:** 30% more enemies alone changed nothing in the server room (57 of 100), presumably because they also bring more experience. So experience is divided by `count` when it is collected. With that it was 43 of 100. This also applies to the experience of bosses.
- **Not only damage:** With 30% more damage alone, the bot won 32 of 100 runs in the server room, but many ended before 13:00.
- **Health:** stays as it is, more of it would mainly make the runs drag on.
- **First run** (`--weapons start`): the bot won 43 of 100, before 53 of 100. So it became harder by about as much as the normal day in the office.
- **Fluctuations:** With 160 runs the standard error is about 4 percentage points. The bot does not avoid the cables in the server room, so it does worse there than a human. How often Enrico wins himself is not known yet.
- **Older values:** All win rates further below that are not marked otherwise date from before this change.

**Health of the bosses:** always round thousands (Enrico, 2026-12-26). 12:00 1,000, 15:00 4,000, 17:00 18,000 to 20,000. With the change from 950, 3,600 and 19,500, the smart bot won 112 instead of 118 of 200 runs in the open-plan office, 95 of 200 in the server room and 46 of 100 in the canteen. The colleague with a cold and the micromanager were not in the game yet at that point, with them it was 70 of 100 in the open-plan office.

### Archive and mail room adjusted after the nightly run
The nightly run of 2026-12-31 (640 runs each) found five values off target: mail room without stress 33.3% (target 25%), archive 18.9% at stress 5 (24%) and 4.5% at stress 8 (12%), open-plan office 34.7% at stress 8 (25%) and 20.9% at stress 10 (12 to 13%). Enrico agreed to the following changes (2027-01-01). Smart bot, clerk, 160 to 200 runs each (standard error 2 to 3.5 percentage points):

| Place | No stress | Stress 5 | Stress 8 |
|---|---|---|---|
| Archive | 24.4% (24%) | 21.5% (24%) | 10.6% (12%) |
| Mail room | 23.5% (25%) | not measured | not measured |

- **Data protection officer:** 4 instead of 5 bars, which stay for 2 instead of 3 seconds, 10 instead of 14 damage by bars and 14 instead of 20 by the deadline (`PRIVACY`). At stress 5, 54 of 136 runs that got to her ended within her first minute, in the mail room 13 of 129 in the same minute (measured with 120 and 100 runs per setting).
- **Not the second boss:** without it, the bot won 19 instead of 18 of 100 runs in the archive at stress 5.
- **Not the noon boss:** with the rolling shelf the bot won 21 of 120, with the moth 23 of 120. With a softer rolling shelf as well, the archive became too easy without stress (66 of 200, 33%), so it stays as it was.
- **Health of the other enemies** (`foeHp` in `ROLL`): archive 0.94 instead of 0.9, mail room 1.23 instead of 1.18. In the mail room the bot won 59 of 200 with 1.21 and 20 of 120 with 1.25. More damage there would have made the archive harder too.
- **Open-plan office:** new targets instead of other values, 33% at stress 8 and 20% at stress 10. Without stress it is right on target (49.5%), and as the first floor it may stay the easiest.
- **Seminars** change nothing for the clerk: with all three, the bot won 40 of 120 runs (33%) in the open-plan office at stress 8, without them 34.7%. Other characters have not been measured.
- **Not measured:** mail room with stress and archive at stress 10, the nightly run does that.

## Dodge roll
- **Effect:** On the office chair you roll 180 pixels in the walking direction, for 0.35 seconds and invulnerable while doing so. Soup, slowing enemies and trays have no effect during that time, furniture stops you. The recharge time of 6 seconds runs from the start of the roll. Everyone has the roll from the beginning.
- **Display:** The yellow ring under the character fills up again and briefly flashes white at the end, on a phone the button fills up too.
- **Not to be confused with the weapon:** The chair of the roll is orange, stands upright, and the character sits on it. The chairs of the weapon are blue and spin.
- **No accidental picks:** Space bar and A also confirm the selection in menus. So anyone who rolled in the last second before levelling up or losing cannot pick anything for a short time (0.9 seconds).
- **Balancing:** Enemies can take 18% more, in the open-plan office only 8% until version 0.1.158, in the server room nothing extra since version 0.1.110 and in the archive since 0.1.147, in the mail room 23% since 0.1.211 (`foeHp` in `ROLL` in `src/data/days.ts`), bosses stay at their full thousands. More damage from enemies hardly helped.
- **How the bot plays:** After 0.2 seconds of reaction time it rolls to where there is most space, if three enemies are close around it, a boss is very near or it is standing in an announced danger.

Measured on 2026-12-26 with version 0.1.47, office clerk, normal day in the open-plan office, all weapons, without upgrades, smart bot. The upgrades have not been measured again with the roll yet:

| State | Won |
|---|---|
| Before, without the roll | 182 of 320 |
| With the roll, without balancing | 132 of 200 |
| plus 15% more damage from enemies | 102 of 160 |
| plus 5% more enemy health | 98 of 160 |
| **plus 8% more health, built in** | 91 of 160 |
| plus 10% more health | 91 of 160 |

On the other floors, 160 runs each. "After" already includes the finer graphics from 0.1.50, which change nothing about the gameplay:

| Place | Before | After |
|---|---|---|
| Server room, 8% more health | 97 | 89 |
| Canteen, 8% more health | 74 | 103 |
| **Canteen, 18% more health, built in** | 74 | 83 |
| Canteen, 28% more health | 74 | 70 |

In the canteen the roll helps the bot the most, presumably against the ladle strikes. Together with earlier measurements it won 175 of 360 runs there before (49%), so 18% comes closest.


## Cards when levelling up
Enrico asked what can be done about the many weapons and gear making upgrades for what you already carry less likely (2026-12-27), and chose to act on Claude's suggestions. Both apply in the daily shift too.

- **Safe card:** One of the cards always improves something you carry, or promotes a weapon, as long as that is possible. The cards are drawn as before. Only if none of them improves anything, the last one is replaced. So cards that already had an upgrade among them stay as they were. It also applies after reshuffling and dismissing.
- **Matching gear:** New gear that promotes one of your weapons is three times as likely as other new gear (`MATCHING_GEAR` in `src/ui/offers.ts`). It takes that share from the other gear, so gear as a whole does not become more likely.

How often three cards contain it, from 4,000 offers each with 17 weapons, everything unlocked:

| You carry | An upgrade, before | after | Matching gear, before | after |
|---|---|---|---|---|
| only the starting weapon | 23% | 100% | 7% | 11% |
| two weapons, one piece of gear | 64% | 100% | 15% | 28% |
| three weapons, two pieces of gear | 86% | 100% | 17% | 34% |

Measured on 2026-12-27 with the smart bot and the office clerk on the normal day, all 17 weapons, without purchases, 100 runs each (standard error about 5 percentage points):

| Place | Target | Before | After |
|---|---|---|---|
| Open-plan office | 50% | 48% (from [mop and desk bell](#mop-and-desk-bell)) | 60% |
| Server room | 40% | 33% | 45% |
| Canteen | 30% | 34% | 46% |
| Mail room | 25% | 29% | 41% |
| Archive | 24% | 15% | 26% |
| Executive floor | 20 to 25% | 15% (260 runs, from [mop and desk bell](#mop-and-desk-bell)) | 34% |
| Car park | 18% | 6% | 28% |

- **Easier everywhere:** by 11 to 22 percentage points. The executive floor no longer suffers from the 17 weapons, and all floors except for the archive are now above their target, the server room only within chance.
- **Adjusted afterwards:** All floors got more damage and more enemies, see [Difficulty](#difficulty).

## Packing list
Enrico commissioned it on 2026-12-27. The number of weapons, where it counts and the wording are suggestions by Claude.

- **What it does:** Weapons left at home are not offered during the run, as if they had been dismissed right at the start. It costs no dismissal. The list stays until it is changed, and the other new weapons move up, so new weapons don't come less often overall. Gear is not affected, the counterparts of these weapons are still offered.
- **How many:** three at most, and at least six unlocked weapons always come along (`PACKING` in `src/data/weapons.ts`). So the list opens with the seventh weapon and allows all three from the ninth on. The sales rep can carry five weapons and still has a choice.
- **Starting weapon:** always comes along. If it is on the list of another character, the entry is only ignored, until a new one needs its place.
- **Where it counts:** on workdays and in the boss marathon. Not in the daily shift, where everyone has the same conditions, so the leaderboard is not affected.
- **Where it is:** a screen of its own, opened from the tab Workday in the HR office.
- **Difficulty:** no difference beyond chance. The smart bot won 62 of 100 runs in the open-plan office without the list and 63 without desk bell, mop and graphics pen. On the executive floor it won 38 and 35 of 100. These three are an example, not the best possible choice, and a player who picks to suit their style may gain more. Measured with the [safe card](#cards-when-levelling-up).

## Dismissing
- **For everyone:** Once per run, everyone may dismiss one weapon or piece of gear from the offers, also in the daily shift. The "Veto" upgrade adds further uses, which like all purchases does not count there.
- **What happens:** The dismissed item does not come back that day, only its card is replaced. The remaining new weapons or gear move up, otherwise something new would come less often overall. What you already carry stays, but is no longer improved. Promotions, small bonuses and the sandwich cannot be dismissed.
- **Difficulty:** The normal day gets a little easier. Without purchases, the smart bot won 105 of 200 runs before, 125 of 200 with one dismissal.

## Upgrades in the office shop
- **Ten levels where it fits** (Enrico, 2026-12-26): nine of the first 14 upgrades, and six of the [seven for weapon values and material](#seven-upgrades-for-weapon-values-and-material). For Works council, Veto, Sick note, Reserved desk and Flexitime the effect cannot be divided further, and more of it would make the game much easier.
- **Smaller steps, same maximum:** Seat cushion 40 health, Reading glasses 20% damage, Training course 6% experience, Dismissal protection 0.1 seconds. Soft insoles now give 10 instead of 9% speed.
- **Higher maximum:** Pay rise 60 instead of 30%, Magnetic name tag 50 instead of 20%, Meal vouchers 50 instead of 30%, Thermos flask 0.5 instead of 0.2 health per second (Enrico, 2026-12-26: 0.2 was too weak).
- **Prices by benefit** (Enrico, 2026-12-26): at first around €180 per percentage point that the bot wins more often with the upgrade maxed, €29,500 in total.
- **Higher prices** (Enrico, 2026-12-31), €74,000 in total. A price increase by half came first, then he wanted round prices and accepted higher totals. His own save had bought €20,000 of the €29,500 after 10 wins and one work week, almost only with the clerk. The estimate was 13 wins to the maximum, now it is around 30. He wants more than 15.
- **Round prices** (Enrico, 2026-12-31): at least €50, below €1,000 in steps of 50, above in steps of 500. No level costs less than the one before, and at most three in a row may cost the same. The price of every level is therefore written out in `UPGRADES`. With two in a row, as it is now, ten levels cost at least €1,500. The order by benefit stays, but weak upgrades are now more expensive for what they do.
- **Why it was faster than planned:** Floor, stress and pay rise multiply. With his upgrades a win of the bot brought around €2,460 in the archive and €2,640 in the server room at stress 4, compared with €730 in the open-plan office without purchases (8 to 15 wins each, 2026-12-31). His achievements brought another €3,170. The earlier estimates of 17 to 29 wins left them out.

Measured in 1,200 runs with the smart bot and the office clerk at the end of quarter in the open-plan office. In each run, every upgrade was maxed with a probability of one half, the bot won 65%. The standard error is 2.7 percentage points, so the order of close values is chance. The Thermos flask was measured in 600 further runs after it was strengthened, with a standard error of 3.9. All values date from before the dodge roll. Measure again with `node tests/simulation.ts --rounds 600 --day 2 --upgrades random`.

| Upgrade | Won more often, measured | Total price |
|---|---|---|
| Sick note | +19.4 | €7,500 |
| Reserved desk | +17.2 | €6,500 |
| Reading glasses | +16.5 | €6,450 |
| Seat cushion | +10.6 | €4,500 |
| Flexitime | +10.1 | €4,000 |
| Magnetic name tag | +9.1 | €3,900 |
| Training course | +6.4 | €3,250 |
| Veto | +6.1 | €2,500 |
| Meal vouchers | +4.9 | €2,750 |
| Thermos flask | +4.9 | €2,750 |
| Soft insoles | +4.0 | €2,250 |
| Dismissal protection | +3.8 | €2,250 |

Estimated instead of measured:

| Upgrade | Reason | Total price |
|---|---|---|
| Works council | The bot never reshuffles. The assumption is the same benefit as for Veto. | €2,500 |
| Pay rise | Does not help with winning. Maxed, it brings around €400 more per win on the normal day and has paid for itself there after around 20 wins. | €8,150 |

With all upgrades, the bot won 56 of 60 runs at the end of quarter in the server room, 92 of 100 before the change. The difference may be chance, it was already easy before. Without purchases nothing changes.

### Extra effects for weak upgrades
Enrico wanted weak upgrades to become more useful without making the game much easier, and accepted these on 2026-12-26. Prices stayed the same.

- **Works council and Veto:** Every bought reshuffle or dismissal that is left pays €10 after a win (`UNUSED_PAY` in `src/data/career.ts`). It is a fixed amount without the factors for floor, workday, stress and pay rise. Nothing after a loss, otherwise quitting right away would bring money. The ones everyone has don't count.
- **Training course:** At level 10 there are four cards to pick from at every fifth level (`EXTRA_CARD`).
- **Soft insoles:** The dodge roll is ready 2% sooner per level, so after 4.8 instead of 6 seconds at the most.
- **Thermos flask:** Its own healing counts twice below 30% health (`LOW_HEALTH`). The sidebar shows the value without that.
- **Totals in the shop:** Every upgrade with several levels shows what it gives now and at the next level, calculated from `n` in `UPGRADES`.
- **Left out for now,** because each would have made the bot win around 5 percentage points more often: Meal vouchers turn surplus healing into a reserve, Dismissal protection pushes enemies away after a hit.

Smart bot, clerk, all upgrades, end of quarter, stress 5, 60 runs each. Together that is 88 instead of 69 of 240 runs, about 8 percentage points more with a standard error of 4. Single floors fluctuate more. The performance targets have not been measured again:

| | Open-plan office | Server room | Canteen | Executive floor |
|---|---|---|---|---|
| Before | 26 | 21 | 15 | 7 |
| After | 37 | 23 | 16 | 12 |

Measured with the dodge roll, before the floors became harder and before these effects, in 400 runs at the end of quarter in the open-plan office at stress 2 with `--upgrades random`. The standard error is 4.8 percentage points: Dismissal protection +14.5, Seat cushion +13.4, Sick note +12.6, Reading glasses +12.4, Reserved desk +12.0, Soft insoles +7.7, Magnetic name tag +6.6, Meal vouchers +5.9, Flexitime +5.1, Training course +4.5, Thermos flask +3.0, Veto +0.2.

### Seven upgrades for weapon values and material
Several values could not be improved in the shop at all. Claude suggested seven upgrades for them, Enrico wanted all of them (2026-12-27). Names, values and prices are suggestions by Claude.

- **First values were too strong:** 0.5% critical hits, 1.5% damage to bosses, 1% area reach and 0.5% recharge time per level. At stress 8 the bot won 76 of 100 runs with the seven upgrades and 48 of 100 without. Stress 8 is meant to challenge fully developed saves, so these four became weaker.
- **Requisition slip:** two levels, each brings one more piece of material from the 12:00 boss. Ten levels would have meant eight without any effect. It hangs on that boss, because the find spots would make quitting early worthwhile.
- **Sharp elbows and Deadline extension** hardly help the bot. The knockback protects humans who are cornered, and the duration only counts for laser, puddles, plants and paint. They are therefore the cheapest.
- **Decimals:** Recharge time and area reach show one decimal place on the pause screen and in the sidebar, otherwise one level would be invisible.

Measured on 2026-12-27 with the clerk, all 14 older upgrades, end of quarter and stress 7, 160 runs each in the open-plan office and the server room. Each of the six was maxed in every second run, at three times its first strength, so that small effects stand out from chance. The measured column is the average of both floors divided by three, with a standard error of about 1.6 percentage points. The next one is scaled to the values built in, assuming that the benefit grows evenly:

| Upgrade | First values, measured | Built in, per level | Benefit, estimated | Total price |
|---|---|---|---|---|
| Fast-track folder | +5.0 | 0.3% recharge time | +3.0 | €2,000 |
| Floor plan | +4.3 | 0.5% area reach | +2.1 | €1,750 |
| Lucky penny | +3.6 | 0.3% critical hits | +2.2 | €1,750 |
| Public speaking course | +3.5 | 1% damage to bosses | +2.3 | €1,750 |
| Deadline extension | +0.9 | 2% effect duration | +0.9 | €1,500 |
| Sharp elbows | -0.8 | 3% knockback | none | €1,500 |
| Requisition slip | does not help with winning | 1 piece of material | not measured | €3,000 |

Clerk, end of quarter, stress 8, tier III, open-plan office, 100 runs each, all upgrades. The standard error of the difference is 7 percentage points:

| | Without the seven | With the seven |
|---|---|---|
| First values, on version 0.1.135 | 48 | 76 |
| Built in, on version 0.1.138 | 43 | 62 |

So fully developed saves have it noticeably easier at stress 8, but still lose more than a third of the runs. If that is too easy for Enrico, stress 8 is the place to adjust.

### Critical damage
Enrico asked for it as a value of its own and accepted Claude's suggestion (2026-12-27). A critical hit deals 200% damage (`BASE.critDmg`), all bonuses are added to that in percentage points. Together with the chance it makes a play style of its own: first the chance, then the damage.

- **Highlighter:** 25 points at level 5 only (`top` in `PASS`), so that no further card joins the full selection.
- **Added emphasis:** a shop upgrade with 2 points per level, 20 at level 10. It costs €1,500, as little as the other two weakest ones. It brings 2 to 6% more damage on average, depending on the highlighter, compared with 20% for the Reading glasses at €6,450.
- **Project manager:** 25 points, but only 4 instead of 8 percentage points more chance. Without the highlighter that is about the same damage as before, with it at level 5 about 12% more.
- **Daily shift:** character and highlighter count, the shop upgrade does not, as always.

Average damage of all hits compared to before, calculated from chance and damage:

| | Without the highlighter | Highlighter at level 5 |
|---|---|---|
| Clerk, nothing bought | same | +7% |
| Clerk, all upgrades | +2% | +13% |
| Project manager, nothing bought | -1% | +12% |

The smart bot does not win more often because of it, open-plan office, normal day (2026-12-27):

| | Before | After |
|---|---|---|
| Project manager, nothing bought | 98 of 200 | 98 of 200 |
| Clerk, stress 8, all upgrades | 76 of 100 | 75 of 100 |
| Clerk, nothing bought | 44 of 100 | 49 of 100 |

The standard error of the differences is 5 to 7 percentage points. Measured on version 0.1.151, before the five new [status effects](#status-effects), one of which adds to the chance of critical hits. The other floors were not measured.

### Earlier measurements
From before the ten levels, the eight newer upgrades came with version 0.1.44. The first draft was stronger:

| Only this upgrade maxed, first draft, normal day in the open-plan office | Won |
|---|---|
| Nothing | 105 of 200 |
| Thermos flask, three times 0.2 health per second | 75 of 100 |
| Thermos flask, three times 0.1 health per second | 59 of 100 |
| Flexitime | 73 of 100 |
| Reserved desk | 72 of 100 |
| Training course, three times 4% | 71 of 100 |
| Veto, three dismissals | 63 of 100 |
| Dismissal protection, three times 0.1 seconds | 63 of 100 |
| Magnetic name tag, three times 10% | 62 of 100 |
| Meal vouchers, three times 20% | 62 of 100 |

With all six upgrades of that time, the bot already won the normal day 95 out of 100 times. The end of quarter in the server room is therefore more meaningful, measured before it had its own enemies:

| Bought | Won |
|---|---|
| The first six upgrades, without dismissing | 27 of 60 |
| The first six upgrades, one dismissal | 40 of 60 |
| All, first draft | 59 of 60 |
| All, built in | 56 of 60 |

So the weakening changes little: anyone who has bought everything has it easy even on the hardest day. Further upgrades should therefore not add any more strength.

## Workdays from achievements
Two workdays come with an achievement instead of a win on the day before (Enrico, 2026-12-27). Names, pay and values are suggestions by Claude and stand in `DAY_TYPES` in `src/data/days.ts`.

| Workday | Comes with | Rule | Pay | Won | Pay per win |
|---|---|---|---|---|---|
| Normal day | | | 100% | 29 of 60 | €711 |
| Monday | win on the normal day | | 140% | 18 of 60 | |
| End of quarter | win on Monday | | 200% | 9 of 60 | |
| Casual Friday | Work to rule | two weapons | 125% | 48 of 100 | €913 |
| Open day | Nepotism | twice as many enemies | 140% | 24 of 100 | about €1,310 |

Measured on 2026-12-27 with the smart bot and the office clerk in the open-plan office, without purchases. The pay on the normal day comes from 30 further runs, the one on the open day is converted from 160% pay. The other floors have not been measured.

- **Money of the achievements:** half as much as before, €250 for "Work to rule" and €125 for "Nepotism". Whoever already has one of them has its workday right away.
- **Casual Friday:** The bot wins as often as on a normal day, probably because two weapons grow faster. So it pays only a little more. Characters with more slots get two as well.
- **Open day:** Reinforcements and waves are doubled. With only the usual experience divided among twice as many, the bot won 3 of 40, with 30% more experience 16 of 40, with 60% more 26 of 40. It is 20% more now (`xp`). Every enemy still counts for the pay, so a win brings about 85% more than on a normal day, although the card says 40%.
- **Performance targets on Casual Friday:** "Travel light" allows only one weapon there, otherwise the stake would double by itself. "Promotion round" needs two promotions. With all upgrades the bot hit them in 16 and 34 of 40 runs.
- **Daily shift:** never draws the two days, so nothing changes for the leaderboard.

## Stress levels
They challenge saves with all upgrades again, without weakening the upgrades (Enrico, 2026-12-26). Names and values are suggestions by Claude and stand in `STRESS` in `src/data/days.ts`.

- **Name:** not "overtime", that already means playing on after the win.
- **Even levels plus a few special ones** (Enrico, 2026-12-28): he did not like that every level had an effect of its own. Every level now adds 20% enemy damage and 10% health of all enemies but bosses, counted from the value without stress and the same on every floor (`STRESS_RISE`). Which values rise and how much is a suggestion by Claude.
- **Special levels** stay from then on: 4 a second boss at 12, 3 and 5 o'clock, 6 an elite enemy every minute that makes others around it hurry, 8 bosses below 75% health send out rings of letters, 10 twice as many waves of enemies. Which ones is a suggestion by Claude.
- **Ten levels** instead of eight (Enrico asked on 2026-12-28 whether that is possible). "Burnout? Never heard of it" still needs level 8.
- **Gone:** half the healing, the longer recharge of the dodge roll and damage that differed from floor to floor.
- **Texts:** a level names the sum of all levels up to it and what it brings itself. The pause screen lists the sum once and everything special so far.
- **Second boss:** the noon boss once more at 12, the noon boss next to the 3 o'clock boss at 3, the 3 o'clock boss next to the final boss at 5. Only the final boss ends the day. The roles come from `PLACES`, so new floors need nothing extra.
- **Unlocking:** per floor. The first win there opens level 1, a win at the highest open level the next one, on any workday. Floor achievements count as the first win.
- **Pay:** 10% more per level, multiplied with floor and workday. Deliberately little, so buying all upgrades does not become much faster.
- **On the title screen:** a bar of its own with minus and plus instead of a fifth card (Enrico, 2026-12-27). It shows level, newest drawback, pay and one box per level, locked ones are faint. The middle leads to all levels in the HR office. The bar appears once any level is unlocked. On phones the introduction then disappears, so that "Clock in" stays in view.
- **Sidebar:** shows bonuses without stress, just as the workday does not count there. The drawbacks are on the pause screen.
- **Daily shift:** always without stress. A first win there opens level 1, like it opens floors, but no further level. Performance targets stay the same.

### Even levels, measured
Enrico asked to adjust the difficulty of the levels (2026-12-29). They stay the same on every floor, only the floors and the rings of letters changed. Smart bot, clerk, stapler, all upgrades and end of quarter with stress, tier III at levels 8 and 10, version 0.1.164, 640 runs each (standard error up to 2 percentage points). In brackets the targets, those of level 10 are an assumption by Claude (half of level 8):

| Place | No stress | Stress 5 | Stress 8 | Stress 10 |
|---|---|---|---|---|
| Open-plan office | 45.2% (50%) | 49.7% (50%) | 29.8% (25%) | 18.3% (12 to 13%) |
| Server room | 41.6% (40%) | 38.6% (40%) | 16.2% (20%) | 8.0% (10%) |
| Canteen | 28.4% (30%) | 34.2% (30%) | 13.8% (15%) | 5.9% (7 to 8%) |
| Mail room | 28.1% (25%) | 27.5% (25%) | 12.2% (12 to 13%) | 6.6% (6 to 7%) |
| Archive | 25.6% (24%) | 17.0% (24%) | 5.5% (12%) | 3.4% (6%) |
| Executive floor | 19.2% (20 to 25%) | 19.5% (20 to 25%) | 8.8% (10 to 13%) | 4.7% (5 to 7%) |
| Car park | 15.5% (18%) | 17.0% (18%) | 7.8% (9%) | 3.4% (4 to 5%) |

- **Archive:** The second boss made it unfair: two rolling shelves sent walls with different gaps at the same time, or walls met the bars and the deadline of the data protection officer. Now whoever comes later attacks differently until the way is clear, a check watches over it. Its enemies also have 10% less health (`foeHp` in `ROLL`).
- **Server room:** enemies have 8% less health. With 15% less, the bot won 47% at level 5.
- **Rings of letters:** 10 instead of 16 damage (`LETTERS`). Without any rings, the bot won 16 of 192 runs in the archive at level 8, with them 8 of 199. Elite enemies made no difference (12 of 192 with, 12 of 199 without).
- **What is left:** the archive is still too hard at levels 5 and 8, and the open-plan office is easier than its target from level 8 on. Easier rings help every floor, the office too. The open-plan office without stress stays below its target, as before.

#### Before the adjustment
Smart bot, clerk, stapler, all upgrades, end of quarter, tier III at levels 8 and 10, version 0.1.163, 640 runs each on 2026-12-28 (standard error up to 2 percentage points). In brackets the targets for levels 5 and 8 chosen by Enrico. Half of level 8 for level 10 is an assumption by Claude:

| Place | Stress 5 | Stress 8 | Stress 10 |
|---|---|---|---|
| Open-plan office | 48.0% (50%) | 29.5% (25%) | 18.0% (12 to 13%) |
| Server room | 31.6% (40%) | 13.0% (20%) | 5.0% (10%) |
| Canteen | 36.9% (30%) | 13.0% (15%) | 6.7% (7 to 8%) |
| Mail room | 29.4% (25%) | 11.1% (12 to 13%) | 6.1% (6 to 7%) |
| Archive | 14.8% (24%) | 2.5% (12%) | 2.7% (6%) |
| Executive floor | 17.8% (20 to 25%) | 6.7% (10 to 13%) | 4.1% (5 to 7%) |
| Car park | 17.0% (18%) | 6.2% (9%) | 4.1% (4 to 5%) |

- **Close to the targets on most floors** without values per floor. The server room and the archive are clearly too hard at levels 5 and 8, the canteen is a little too easy at level 5. Damage per floor would fix that, but then a level would again mean something different on every floor.
- **Level 10** can be won everywhere, about half as often as level 8. In the archive the bot wins level 8 no more often than level 10.
- **Other levels** and other starting weapons have not been measured.

### Older measurements
Everything below was measured with the earlier levels, in which each had a drawback of its own: 1 half the healing, 2 more damage, 3 a slower dodge roll, 4 two bosses, 5 more health, 6 elite enemies, 7 more waves and damage, 8 rings of letters and damage.

Measured with the smart bot, clerk, all upgrades, end of quarter, 40 runs each (standard error up to 8 percentage points). The aim for level 5 was the difficulty of a normal day without purchases:

| Stress | Open-plan office | Server room | Canteen | Executive floor |
|---|---|---|---|---|
| none | 40 of 40 | 39 of 40 | 35 of 40 | 38 of 40 |
| 1 | not measured | 38 of 40 | not measured | not measured |
| 2 | not measured | 34 of 40 | not measured | not measured |
| 3 | not measured | 34 of 40 | not measured | not measured |
| 4 | not measured | 28 of 40 | not measured | not measured |
| 5 | 19 of 40 | 19 of 40 | 20 of 40 | 13 of 40 |

The executive floor still had the printer and the meeting from the office. After the floors became harder, level 5 was measured again with 60 runs each. The drawbacks have not been changed, so level 5 is now harder than a normal day without purchases on every floor:

| Stress 5 | Open-plan office | Server room | Canteen | Executive floor |
|---|---|---|---|---|
| Won | 26 of 60 | 21 of 60 | 15 of 60 | 7 of 60 |

The mail room and the archive came later, there it is 13 of 60 and 5 of 60.

With the [extra effects for weak upgrades](#extra-effects-for-weak-upgrades) it is a little easier again.

Repeat with `node tests/simulation.ts --upgrades all --day 2 --stress 5 --place server`.

### Stress 6 to 8
Smart bot, clerk, all upgrades, end of quarter, open-plan office, stapler at tier III, on 2026-12-27. The aim for level 8 was the difficulty of level 5 without a tier (43 of 100):

- **Level 5** with tier III: 70 of 100.
- **First values** of level 8 (elite every 90 seconds, twice as many events, rings below half the health): 69 of 100. Events help the player more than they hurt: the fire alarm scatters enemies, the power cut slows them down and the cake heals. So level 7 brings waves instead.
- **Stronger elites and rings, waves instead of events:** level 6 70 of 100, level 8 64 of 100. For the bot elites, waves and rings alone change little, it dodges well. Damage makes the difference, so levels 7 and 8 bring some of it too. Humans will probably find the new attacks harder than the bot does.
- **Current values:** level 8 87 of 200 (44%). Levels 6 and 7 have not been measured with them, and neither have other floors and weapons.

### All floors at stress 3, 5 and 8
Smart bot, clerk, stapler, all upgrades of version 0.1.147, end of quarter, on 2026-12-27 after all floors became [harder](#difficulty). 40 runs each at stress 3, 60 at stress 5 and 8 (standard error up to 8 percentage points):

| Place | Stress 3 | Stress 5 | Stress 8 with tier III |
|---|---|---|---|
| Open-plan office | 35 of 40 (88%) | 38 of 60 (63%) | 25 of 60 (42%) |
| Server room | 22 of 40 (55%) | 22 of 60 (37%) | 6 of 60 (10%) |
| Canteen | 28 of 40 (70%) | 29 of 60 (48%) | 4 of 60 (7%) |
| Mail room | 22 of 40 (55%) | 25 of 60 (42%) | 9 of 60 (15%) |
| Archive | 22 of 40 (55%) | 14 of 60 (23%) | 2 of 60 (3%) |
| Executive floor | 22 of 40 (55%) | 14 of 60 (23%) | 2 of 60 (3%) |
| Car park | 21 of 40 (53%) | 16 of 60 (27%) | 2 of 60 (3%) |

- **Stress 5** is at least about as easy as a normal day without purchases, as intended, in the canteen and the mail room clearly easier.
- **Stress 8** was only ever measured in the open-plan office. From the archive on, the bot almost never wins, although it has everything.
- **Since then** both levels have [targets](#targets-for-stress-5-and-8).

### Targets for stress 5 and 8
Enrico chose them on 2026-12-27: level 5 with all upgrades like a normal day without purchases, level 8 with the starting weapon at tier III half of that. They are in `tests/targets.ts`, the nightly run compares them.

Smart bot, clerk, stapler, all upgrades, end of quarter, version 0.1.156, 100 runs each (standard error 3 to 5 percentage points):

| Place | Stress 5 | Target | Stress 8 | Target | Damage from level 2 | from level 7 |
|---|---|---|---|---|---|---|
| Open-plan office | 50% | 50% | 20% | 25% | +60% | +50% |
| Server room | 45% | 40% | 18% | 20% | +55% | +23% |
| Canteen | 33% | 30% | 11% | 15% | +65% | +25% |
| Mail room | 28% | 25% | 18% | 12 to 13% | +75% | +15% |
| Archive | 21% | 24% | 10% | 12% | +43% | +27% |
| Executive floor | 17% | 20 to 25% | 11% | 10 to 13% | +65% | +23% |
| Car park | 20% | 18% | 13% | 9% | +55% | +26% |

The first run of the nightly measurement with these values, 640 runs each (standard error 1.2 to 2 percentage points). No floor stood out:

| Place | No stress | Stress 5 | Stress 8 |
|---|---|---|---|
| Open-plan office | 44.2% | 50.6% | 23.8% |
| Server room | 38.9% | 36.6% | 18.4% |
| Canteen | 29.4% | 33.1% | 15.9% |
| Mail room | 29.8% | 25.5% | 16.4% |
| Archive | 19.1% | 23.3% | 11.6% |
| Executive floor | 18.9% | 16.3% | 9.5% |
| Car park | 18.6% | 17.2% | 9.7% |

- **Damage per floor** (replaced by the even levels): With the same values everywhere, level 8 was almost impossible on the upper floors and easy in the open-plan office. So `dm` of levels 2 and 7 differed from floor to floor.
- **Level 8 itself** adds 10 instead of 20% damage, its drawback is mostly the rings of letters.
- **Server room at stress 8** was measured with 47% from level 2 and 30% from level 7, together the same damage.
- **Other levels change too:** 2 to 4 with the damage of level 2, 6 and 7 as well. They have no targets.

## Boss marathon
A mode of its own in which only bosses come, one after the other (Enrico, 2026-12-26). Everything below is a suggestion by Claude. The values stand in `MARATHON` in `src/data/days.ts`.

- **Order:** first the fourteen bosses of 12:00, then 15:00, then 17:00. The list comes from `PLACES` (`MARATHON_BOSSES`), so bosses of new floors join by themselves. Only the texts say "twenty-nine", `tests/check.ts` reports that.
- **Floors:** Every boss fights on its own floor. Lift doors close in between and hide the change. Only two bosses that take turns come one after the other, without a ride.
- **Only bosses:** no reinforcements and no events. Helpers that a boss calls still come, but bring no experience, otherwise farming them would be worthwhile. They leave with the boss.
- **Getting stronger:** 15 picks before the first boss. After that only bosses bring experience, and every level costs the same.
- **Difficulty:** Bosses have twice the health and keep their full thousands. With every boss defeated, the player takes 5% more damage.
- **What counts:** character and shop purchases. Workday, performance target and statistics stay out of it. Stress has levels of its own, see below.
- **Pay:** factor 0.4 (Enrico, 2026-12-31), a win brings around €900 without upgrades and €1,460 with most of them. It was 0.6 before, meant for around €700 per win, but with twenty-nine instead of twelve bosses a win had grown to €1,360 and €2,180, in about half the time of a workday. The achievement "Clean sweep" brings €250 once and the red carpet.
- **Stress:** levels 1 to 10 are chosen on the screen of the marathon (Enrico, 2026-12-31, because it was too easy with good purchases). The first complete marathon unlocks level 1, each further one at the highest level the next. They are separate from the levels of the floors. Each brings 20% more damage and 10% more pay as there. Of the special ones only the rings of letters from level 8 apply (`special` in `MARATHON`), because the others need a workday or bring enemies besides the bosses. That separate levels, the choice of special ones and the best marathon per level are suggestions by Claude.
- **More health for the early bosses** was measured as an alternative and rejected: with twice the health at 12:00 and one and a half times at 15:00, the bot without upgrades won 3 of 60, with most upgrades 44 of 60, as often as before.
- **Unlocking:** with the first win in the open-plan office. The achievements of bosses, levels and promotions count here too, those of a workday don't.
- **Best marathon:** per stress level the number of bosses, with all twenty-nine the time.

Measured on 2026-12-26 with the smart bot, all weapons unlocked:

| Character and upgrades | All twelve | Median length of a win |
|---|---|---|
| Office clerk, none | 28 of 160 (18%) | 4:49 |
| Office clerk, all | 70 of 80 (88%) | 4:37 |

Measured again with version 0.1.86, in which the bot sees the attacks of the board and enemies on the executive floor deal more damage: office clerk without upgrades 55 of 160 (34%). Not adjusted, the other values here are older.

With the three bosses of the mail room, so fifteen in total, it is 45 of 160 (28%), median length of a win 6:33. Not adjusted. Enemies in the mail room have dealt 4% more damage since then.

With the three bosses of the archive, so eighteen in total, it is 55 of 160 (34%), median length of a win 6:28. Measured again with the status effects it is 44 of 160 (28%), median 6:10, so the difference is chance. Not adjusted.

With the coffee machine, so nineteen in total, it is 45 of 160 (28%), median length of a win 6:53. Not adjusted.

With all twenty-nine, measured on 2026-12-31 with the office clerk. 40 runs have a standard error of up to 8 percentage points:

| Upgrades and stapler | Stress | All twenty-nine |
|---|---|---|
| none | 0 | 6 of 40 (15%) |
| all | 1 | 27 of 40 (68%) |
| all, tier III | 0 | 38 of 40 (95%) |
| all, tier III | 2 | 21 of 40 (53%) |
| all, tier III | 5 | 20 of 40 (50%) |
| all, tier III | 8 | 11 of 40 (28%) |
| all, tier III | 10 | 8 of 40 (20%) |

With the three bosses of the car park, so twenty-two in total, it is 37 of 160 (23%), median length of a win 6:42. The difference can be chance, but three more bosses at the end do not make it easier. Not adjusted.

Without upgrades, most runs of the first measurement ended at the ninth boss, the first one of 17:00 (45 of 160). With 7% instead of 5% more damage per boss it was 18 of 160 and 50 of 60, and there the intern won 3 of 40 and the department head 2 of 40. Repeat with `node tests/simulation.ts --mode marathon --rounds 160`.

## Work week
A mode of its own with five short days in a row (Enrico, 2026-12-30). That weapons and health carry over and that the player chooses the floor after every day comes from the idea he picked. Everything else below is a suggestion by Claude. The values stand in `WEEK` in `src/data/days.ts`.

- **Days:** three minutes each, in which the clock runs from 09:00 to 17:00. Then the boss comes, and the day ends once it is defeated. Everyone else goes home, and experience, mail and sandwiches come by themselves.
- **Bosses:** On Monday and Wednesday the 12:00 boss of the floor, on Tuesday and Thursday that of 15:00, on Friday the final boss. The easy ones have more health later in the week, always in full thousands: 1,000, 4,000, 8,000, 12,000 and around 20,000.
- **Getting harder:** Every day starts at a later point of a normal workday (`from`) and goes on from there, so every morning is calmer than the evening before. The damage to the player also rises from day to day (`dm`). On Monday it is lower than usual, because losing in the first minutes of a long mode is no fun.
- **Choosing the floor:** Monday is on the floor chosen on the start screen. After that every unlocked floor comes once before one comes again, never the same twice in a row. The buttons show the pay and the boss of the next day, higher floors pay more and hit harder. Health is not refilled overnight, so the choice depends on it.
- **What counts:** character and shop purchases. Workday, stress, performance target and statistics stay out of it, as in the marathon.
- **During the day:** one call of the boss, never twice about the same in a week, one find spot with material of the floor, and events as usual. What bosses leave behind counts once per day.
- **Pay:** every day with the factor of its floor, all of it times 0.6. It is paid out at the end, also after a loss. The achievement "Thank God it's Friday" brings €250 once.
- **Unlocking:** with the win in the server room, because three floors are open from then on and there is something to choose.
- **Best week:** the number of days, then the pay.
- **No overtime and no closing credits,** not even in the car park.
- **Special abilities** work as on a normal day. In the evening their effect ends, but they keep recharging into the next day. The measurements below are without them.

Measured on 2026-12-30 with the smart bot as the office clerk, all weapons and floors unlocked, Monday in the open-plan office, every other floor picked at random:

| Upgrades | Whole week | Lost on Monday to Friday | Pay for a whole week |
|---|---|---|---|
| None | 16 of 40 (40%) | 7, 1, 1, 8, 7 | around €2,600 |
| All | 15 of 18 (83%) | 0, 1, 0, 0, 2 | around €3,800 |

A whole week takes about 18 minutes of play. Other characters and starting on a higher floor have not been measured. With damage 0.8 instead of 0.55 on Monday, 7 of 18 weeks ended there. Repeat with `node tests/simulation.ts --mode week --rounds 40`, which takes about five minutes.

## HR office
- **Five tabs instead of one long page:** Team, Looks, Workday, Shop and Achievements. The tabs, the money and "Clock in" stay visible when scrolling, with the current selection above the button. On phones in portrait format there is no room beside the tabs, there the money hangs from them.
- **Where new things belong:** everything about the characters and their weapons under Team, everything that only changes the looks of the figure under Looks, everything about the next run under Workday, permanent purchases in the Shop. A sixth tab no longer fits in the row on narrow phones, the five already need their symbols above smaller names there.
- **Looks have a tab of their own** (Enrico, 2026-12-31), because Team had become too full: outfit, companion, seat and title. Gold stays under Team, because it belongs to tier 3 of the starting weapon, and floor coverings stay under Workday, because they are laid per floor.
- **Preview for the looks:** figure, companion and seat side by side in front of a mirror, with the staff badge for the title. It stays in view while choosing, on phones as a narrow strip below the tabs. The size relations are close to those in the game, only the figure is a little larger (chosen by Claude).
- **Choosing the character** (Enrico, 2026-12-31): small tiles with portrait and name, next to them the details of one character with ability, seminars, workshop, weapon tier and gold. Before that, every card showed everything and only about one row was visible at once. The drawback is that the bonuses of two characters are no longer next to each other. Locked characters can be looked at too and show what is missing. On phones in portrait format the details are a sheet from below that leaves the tiles above it within reach. Chosen by Claude: next to the tiles one click selects an unlocked character, in the sheet there is a button for it. The materials stay below, because they are the same for everyone.
- **Pictures under Workday** (Enrico, 2026-12-31, found the tab too dull): floors, workdays and performance targets use the pictures of the start screen, only the chosen target is signed and stamped with the stake. Every stress level has a picture of its own in `src/graphics/stress-cards.ts`, a new level needs one there. Chosen by Claude: the background turns from green to red with the stress, locked cards are grey, and on phones in portrait format the pictures stand beside the text, so that the page hardly gets longer.
- **Wide screens:** from 1240 pixels the card grows up to 1600 pixels and shows more columns, among them five tiles with characters next to each other. The number of columns avoids a single character or floor alone in the last row, check it when adding some.
- **Selection on the start screen:** four picture cards next to "Clock in" for character, workplace, workday and performance target, also for the open-plan office and "No target". Each leads directly to its selection in the HR office.
- **Title picture:** shows the selected workplace. The boss and enemies come from `PLACES`, new counterparts appear there by themselves. Only the furniture is defined per floor in `TITLE_FURNITURE` in `src/graphics/title.ts`. The workplace card shows the same scene in small.
- **Start screen as a desk:** Enrico chose it from two drafts (2026-12-27). From 1000 × 560 pixels the cards lie on a desk below the open title picture. Everything smaller gets a clipboard, phones in landscape a flat card with all four cards in one row. The controls have a screen of their own, their button is highlighted until the first run.

## Statistics
They should show whether the difficulty is right for real players, the bot alone does not tell. They are at the top of the achievements, with the details collapsed so that the achievements stay within reach.

- **Individual runs instead of counters:** Stored are character, floor, workday, shop levels bought and win or loss (`rounds` in the save). This way, combinations can also be evaluated later. The last 500 runs are kept.
- **Upgrades:** They strongly affect the win rate, so there are groups by levels bought (`UPGRADE_GROUPS` in `src/data/statistics.ts`).
- **What counts:** the first end of the run, overtime no longer changes anything. Quitting counts as a loss, otherwise the rate would look too good. Only before 10:00 does it not count, because by then people have usually just changed their mind. Anyone who closes the page in the middle of a run does not show up.
- **Daily shift:** counted separately, because upgrades don't apply there and all weapons are included.

## Overview of enemies
Shows who appears on which floor and whom you have already defeated there (Enrico, 2026-12-26). It is in the achievements tab, collapsed like the statistics.

- **Never defeated:** only a shadow with "???", without name, values or time (Enrico, 2026-12-26). Once defeated on any floor, an enemy is known everywhere, but it only counts as defeated on the floors where you beat it.
- **What counts:** the same as for the enemies dealt with in a run, so no copies made by the copier. The daily shift counts too. Defeats are saved at the end of the run.
- **Values:** health at 09:00 on a normal day without stress, including the compensation for the dodge roll. Speed is relative to the basic speed of the player.
- **Nothing to maintain:** The list is derived from `DAY`, `BOSSES` and `PLACES` (`src/game/defeated.ts`). New enemies only need a name and text in `foes` in every language. Bosses use their name from `bosses`, and a hint in `foeIntros` can replace the text. `tests/check.ts` reports what is missing.

## Coffee machine
At 12:00 in the open-plan office, the coffee machine takes turns with the printer (Enrico, 2026-12-26). How they take turns and all values are suggestions by Claude, the values stand in `COFFEE` in `src/data/foes.ts`.

- **Taking turns:** strictly in turn, not at random, and the printer comes first. Only a boss that has shown up gives way to the other one, so a run that ends before 12:00 does not count. The save remembers whose turn it is (`alternate`), for every pair on its own. Which boss takes turns with which is in `alternates` in `PLACES`, so other floors could have pairs too.
- **Daily shift:** The date alone decides, and it does not change whose turn it is.
- **Also in overtime and with stress:** Whoever came at 12:00 comes again, at stress level 4 as a pair.
- **Hot puddles:** seven in a row, in turn at the player's feet and ahead of them. They stay for 6 seconds. A glowing rim and light crema tell them from the coffee of your own weapon.
- **Steam jet:** turns around once while the machine stands still. The circle shows how far it reaches, arrows show which way it turns. It starts far enough away that even the slowest character gets out of the circle from right next to the machine.
- **Other enemies** get hurt by both as well.
- **Achievements:** "Descaled", see [achievements of the bosses](#achievements-of-the-bosses).
- **Difficulty:** the same as with the printer. In 320 runs each, the smart bot won 183 with the printer (57%) and 182 with the coffee machine (57%). Its first version was too easy with 223 of 320 (70%), so its puddles and jet hit harder, the puddles grew and the breaks became shorter. The printer figure is above the target of 50% for the office, probably because of the status effects from version 0.1.90.

## Alternating bosses
Every floor has a second boss at 12:00, the open-plan office also at 15:00 (Enrico, 2026-12-27). Names, attacks and values are suggestions by Claude, the values stand in `TANGLE`, `VENDING`, `FORKLIFT`, `MOTH`, `APPRAISAL`, `CONSULTANCY` and `WRECKER` in `src/data/foes.ts`. They take turns like the [coffee machine](#coffee-machine) and the printer.

- **One turn per pair:** `alternate` in the save lists the second bosses whose turn it is, so no pair changes another, not even the two in the office. In the daily shift the date draws every pair on its own. Saves from before start with the first boss again.
- **Cable tangle, in turn with the server cabinet:** Four arms lash out one after the other, in turn at the player and ahead of them, then two stars of eight arms, the second one into the gaps of the first. Whoever is hit is tied up for 0.9 seconds. A dodge roll gets free at once, and no other arm hits in the meantime.
- **Vending machine, in turn with the dishwasher:** Twice in a row it sends five cans across the floor. They bounce off furniture and the edge of the screen up to three times and also hurt enemies. Then it topples over onto the strip shown and loses six more cans.
- **Forklift, in turn with the pneumatic tube:** Five crates land around the player on the side away from it, with gaps to slip through. Then it charges twice and smashes every crate on its way into splinters. Crates stand for 8 seconds and also stop enemies.
- **Appraisal, in turn with the meeting:** It asks a question, and two fields with answers appear left and right of the player. After 3.6 seconds, whoever is not in the field with the answer the company wants to hear takes damage. The right answer leaves it speechless for 2.5 seconds, in which it takes 50% more damage, and pushes away the enemies nearby. In between it throws stars in fans and rings. There are eight questions per language, both fields look the same until time is up, and an answer must not take longer than a glance to read.
- **Mass email unlocks later at times:** It still needs the meeting itself. Whoever loses to it on the first try meets the appraisal the next time, and the meeting again after that.
- **Giant moth, in turn with the rolling shelf:** It eats the light: the lamps go out, the light around the player shrinks, and only its eyes and the strips on the floor are left to see. Then it swoops three times along the lines shown. In between it throws two fans of scales. As with the lamps, the darkness never changes a rule.
- **Management consultants, in turn with the paper shredder:** Two people in one coat. A chart with five growing bars rises along a marked line, in between they throw a fan of percent signs. At half health the coat falls and two smaller ones go on, each with shorter charts and fans. Every few seconds they link up with a green line and heal each other. Whoever runs through the line ends the healing and leaves both dizzy for 1.8 seconds. The health bar shows both together, and the boss counts as defeated when both are gone.
- **Tow truck, in turn with the pay station:** It throws its hook twice along the strip shown and pulls in whoever it catches. Then it slams the hook down around itself. A dodge roll gets free, pillars and parked cars stop the hook. In between it drops three cars onto marked spots, which stand as obstacles for 7 seconds, and throws nuts. The parking attendant still calls their orange tow truck, the boss is a green vintage one with a crane.
- **Difficulty:** about the same with either boss, smart bot without upgrades:

  | Floor | Target | First boss | Second boss |
  |---|---|---|---|
  | Server room, 13 weapons | 40% | 96 of 240 (40%) | 47 of 120 (39%) |
  | Canteen, 17 weapons | 30% | 44 of 160 (28%) | 55 of 160 (34%) |
  | Mail room, 17 weapons | 25% | 37 of 160 (23%) | 47 of 160 (29%) |
  | Open-plan office at 15:00, 17 weapons | 50% | 87 of 180 (48%) | 47 of 100 (47%) |
  | Archive, 17 weapons | 24% | 11 of 80 (14%) | 13 of 80 (16%) |
  | Executive floor, 17 weapons | 20 to 25% | 41 of 120 (34%) | 31 of 120 (26%) |
  | Car park, 17 weapons | 18% | 30 of 120 (25%) | 36 of 120 (30%) |

  The first version of the vending machine was too hard with 35 of 160 (22%). Its cans now deal 11 instead of 13 damage and vanish after 5 instead of 6 seconds, the fall deals 17 instead of 20, and the breaks are longer. The boss marathon has not been measured with twenty-nine bosses.

  The last two floors were measured with the better cards when levelling up from version 0.1.135, so both were above their target with either boss until all floors were [adjusted](#difficulty). The difference between the bosses is within what chance explains (standard error about 6 percentage points). The first version of the tow truck was too easy: 32 of 120 (27%) against 16 of 120 (13%) with the pay station, both still with the old cards. It now also throws nuts, hits harder and takes shorter breaks. The bot walks through the line of the consultants as soon as it sees it.

  The first version of the appraisal was too hard with 28 of 80 (35%). Its stars, the wrong answer and touching it now hurt less, the breaks are longer, and the right answer pushes enemies away. The bot always knows the right answer, but only sets off after 0.9 seconds. It does not notice the darkness of the moth. The archive was below its target with both bosses, since then all floors were [adjusted](#difficulty).
- **Measuring:** `node tests/simulation.ts --boss first` or `--boss second` always brings the same boss, without it they take turns. The office has two pairs, there `--boss appraisal` changes only the one at 15:00.

## Achievements of the bosses
Every boss has an achievement of its own (Enrico, 2026-12-26). Names and rewards are suggestions by Claude.

- **Final bosses** already had one through winning on their floor (`achievement` in `PLACES`), nothing changes there. The three members of the board count as one boss.
- **Bosses at 12:00 and 15:00** have an entry with `boss` in `ACHIEVEMENTS` (`src/data/career.ts`) and earn it wherever they are defeated, also in the boss marathon and the daily shift.
- **Only their own:** "Paper jam cleared" now needs the printer and "Meeting adjourned" the meeting. Before, the bosses of the other floors counted too. The mass email therefore only unlocks with the meeting, which everyone meets on the first floor.
- **"Paperless"** still counts for every boss at 12:00.
- **Reward:** €100 times the pay factor of the floor at 12:00, €25 more at 15:00 from the server room on. The eleven new ones bring €1,975 in total, about as much as three wins on a normal day. The cable tangle, vending machine and forklift bring another €450, the giant moth €200, the appraisal €125, the management consultants €225 and the tow truck €250. Since 2026-12-27, five of them bring about half as much and an outfit instead, see [looks from achievements](#looks-from-achievements), and the other twelve a [memento](#mementos-and-titles).

## Achievements for skill and long-term goals
Twelve achievements beyond bosses and floors (Enrico wanted all twelve, 2026-12-27). Conditions, names, rewards and drawings are suggestions by Claude. Together they brought €3,950 at first, since they bring seats and [titles](#mementos-and-titles) too €2,725.

| Achievement | Condition | Brings |
|---|---|---|
| Standing your ground | Final boss without a dodge roll from its arrival on | €75, office stool |
| By the skin of your teeth | At most 10 health when the final boss falls | €100, title |
| Under your own steam | Win without a promoted weapon | €125, title |
| Minimalist | Win without gear | €250, title |
| Works well under pressure | Win with stress 5 or higher | €200, title |
| Burnout? Never heard of it | Win with stress 8 | €500, flaming hair |
| Impressive résumé | Promote every weapon once | €500, mortarboard |
| Met everyone | Defeat everyone in the enemy overview | €500, office ghost |
| Tinkerer | Win with both variants of the same starting weapon | €150, swivel chair with flames |
| Regular | Daily shift on 7 different days | €100, title |
| Target reached | Hit a performance target with the highest stake | €125, shopping cart |
| Time in lieu | 5 hours of overtime, which are five minutes of play | €100, executive chair |

- **On every floor:** wins count on any floor and workday, unlike the older ones for the open-plan office.
- **Marathon:** only "Standing your ground" counts there, for every final boss. The others need a won workday or daily shift.
- **Met everyone:** once is enough, no matter on which floor. The overview counts per floor and therefore shows higher numbers.
- **Daily shift:** seven different days, not in a row. Quitting within the first minute does not count, as in the statistics.
- **Earlier progress:** defeated enemies count, because the overview already stored them. Promotions, variants and daily shifts were not stored and count from this version on.
- **Measured with few runs** in the open-plan office, smart bot, clerk, before the seven newer upgrades: without gear it won 3 of 22 with all upgrades and 0 of 4 without, without promotions 6 of 7 and 0 of 8. Five hours of overtime worked in 4 of 5. Only a rough check that they are possible.

## Achievements for high values
Eight achievements for getting a value of the pause screen high enough in one run (idea by Enrico, 2026-12-30, who picked all eight from a list by Claude). Limits are in `ACHIEVEMENTS` in `src/data/career.ts`.

| Achievement | Limit | Brings | Who gets there |
|---|---|---|---|
| Quick getaway | Speed 175% | €150 | Apprentice, with purchases the intern |
| Double impact | Damage 200% | €100 | Team lead easily, clerk only just |
| Sore spot | Critical hits 45% | €150 | Project lead and security guard with purchases |
| Indestructible | Health 250 | €100 | Janitor easily, clerk rarely |
| Self-healing | Healing 3 per second | €100 | Barista, with the thermos flask everyone |
| All mine | Pickup range 350% | €100 | Receptionist, with purchases everyone |
| Piecework | Weapon recharge time 55% or less | €150 | Working student and IT colleague |
| Jack of all trades | Three of these seven in the same run | €300, title | Long-term goal |

- **When they count:** right after picking a card, because nothing else changes these values during a run. The run does not have to be won.
- **Everywhere:** on every floor and workday, in the daily shift and in the marathon.
- **Measured on 2026-12-30** with the smart bot in the open-plan office. It picked the matching gear first where a character is named.
  - Before the four newer small bonuses, 128 runs: without purchases none of the limits in 24 runs. With all purchases, apprentice, team lead, project lead, janitor, barista and working student got to their limit in at least 9 of 10 runs each. Three at once never happened.
  - With them, 90 runs: still none in 10 runs without purchases. With all purchases, project lead, security guard, intern and receptionist got there in 7 of 7 runs, working student and IT colleague in 6 of 7. The clerk now gets to the critical hits (2 of 28 runs) and the recharge time (1 of 28) too, with clovers and energy bars. Three at once worked in 4 runs, 3 of them out of 10 with the team lead going for tie pin, fruit and magnet.
- **Limits stayed as they were** after the second measurement. New bonuses on these values make them easier, so measure again then.

## Bosses in the server room
- **Server cabinet at 12:00, hacker at 15:00:** They replace the printer and the meeting, also in overtime. Which boss stands in for which is defined per floor in `PLACES` in `src/data/days.ts`.
- **Achievement pictures:** Those that unlock a weapon show the weapon. All others have a picture of their own matching the name (`src/graphics/badges.ts`) instead of a banknote, the reward is in the text (Enrico, 2026-12-25).
- **Swapped controls:** 1.6 seconds of warning, then 2.6 seconds swapped, with a ring, arrows and text at the character. The hacker stands still meanwhile. The bot adapts after 0.6 seconds.
- **Difficulty:** stayed the same. The smart bot won 180 of 400 runs with the printer and meeting, 95 of 200 with the new bosses. Together with the thief and copier it was then 108 of 200.

## Enemies in the server room
The server room should not have the same enemies as the office (Enrico, 2026-12-26). Each has a counterpart there: error message, data packet, hard drive, router, pop-up window, log file, data octopus and backup drive. Only the consultant, chatty colleague, micromanager and colleague with a cold appear everywhere.

- **Same values, same behaviour:** Counterparts inherit both from the original (`like` in `src/data/foes.ts`). Behaviour in the code asks for `e.role`, meaning whom someone stands in for, drawing and hint ask for `e.k`. Shares per floor are in `PLACES` in `src/data/days.ts`.
- **No more sticky notes:** Previously the error message replaced only 60% of them, now all.
- **Virus mail:** From 11:00 it replaces a quarter of the hard drives, at most five lie around at the same time. If you get too close, it explodes after one second and also hits enemies. Shooting it beforehand defuses it. Whatever it blows up itself counts as dealt with, but then it does not count itself.
- **Difficulty:** stayed the same. The smart bot won 172 of 320 runs before and 176 after. It dodges a triggered virus mail, but hardly a dormant one. Nothing changes for the open-plan office.

## Thief and copier
Both replace existing enemies in the daily schedule, the thief from 12:00 and the copier from 13:00. There is at most one of each kind, and after one appears it takes at least 16 or 18 seconds respectively until the next. Sticky notes come in between.

- **Thief:** They only steal experience lying on the floor, at most six clips. When fleeing they are always slower than the player, stay nearby and keep the loot until they are defeated. Off screen, a yellow arrow points to them. What they give back doubled cannot be stolen again by any thief.
- **Copier:** At most six grey copies at the same time, with 80% of the stamina. They give no experience and do not count as dealt with, so that farming is not worthwhile. Once the copier is defeated, they disappear.

Measured with the office clerk on the normal day in the open-plan office:

| Bot | Before | After |
|---|---|---|
| smart | 162 of 320 | 170 of 320 |
| random | 4 of 80 | 10 of 80 |

In the first run (`--weapons start`) the smart bot afterwards won 35 of 80 runs, in the server room with all weapons 37 of 80.

## Colleague with a cold and micromanager
Both force you to change position instead of just dealing more damage. They appear on all floors, at most two of each kind at the same time, and partly replace the phone, thief and email in the daily schedule.

- **Colleague with a cold, from 14:00:** She stops and takes a breath for 0.9 seconds, a red circle shows where she will sneeze. The direction is then fixed. The cloud stays for 2.6 seconds and hurts the player and other enemies, but neither herself nor bosses.
- **Micromanager, from 15:00:** In her visible field of view, weapons reload at 60% of their speed, an eye above the character shows it. She turns more slowly than you can walk around her. Two do not slow you down more than one. Coffee mugs do not reload and are not affected. During a fire alarm and power cut she does not look, because you would not see her field of view in the dark.

Measured with the office clerk on the normal day. The bot dodges the cloud, but neither the warning nor the gaze:

| Place | Bot | Before | After |
|---|---|---|---|
| Open-plan office | smart | 169 of 320 | 183 of 320 |
| Open-plan office | random | 23 of 240 | 17 of 240 |
| Server room | smart | 176 of 320 | 166 of 320 |
| Canteen | smart | 98 of 200 | 101 of 200 |

## New enemies with behaviour of their own
Seven enemies from the backlog (commissioned by Enrico, 2026-12-26). The values are in `REPORT`, `RACE`, `AUDIT`, `COUNCIL`, `TREAT`, `TAPE` and `JUMP` in `src/data/foes.ts`. The details are suggestions by Claude.

| Enemy | From | Where | At once |
|---|---|---|---|
| Internship report | 11:00 | open-plan office, mail room, archive, executive floor | no limit |
| Swivel chair racer | 14:00 | everywhere | 2 |
| Tax auditor | 15:00 | everywhere | 1 |
| Works council member | 16:00 | everywhere | 1 |
| Birthday colleague | 13:00 | open-plan office | 1 |
| System administrator | 13:00 | server room | 1 |
| Queue jumper | 13:00 | canteen | 2 |

- **Replacing instead of adding:** They take the places of file binders, thieves, copiers and colleagues in `DAY`. The three colleagues of one floor share a place there, on the other floors the chatty colleague keeps it. In the server room, canteen and car park the counterparts of the file binder stand in for the report, because not every floor should have the same enemies.
- **Tax auditor:** The shield only stops the player's weapons, except for puddles and plants. Cables, cars and trays hurt him like everyone else. He turns more slowly than you can walk around him up close, and does not turn at all while confused. Weapons that aim choose him last while the shield is facing the player.
- **Works council member:** saves every enemy only once in its life, bosses never. Whoever is still covered wears a blue sign.
- **Birthday colleague:** hands out at most four pieces, otherwise you could keep them alive to heal yourself.
- **System administrator:** The tape is announced for 0.9 seconds and stops enemies too. There is only one at a time, so nobody can be locked in.
- **Bot:** It sees the lines of the racer and the queue jumper and fetches cake, but it neither walks around the tax auditor on purpose nor sees the tape.

Measured on 2026-12-26 with the smart bot and the office clerk on the normal day. Before are the reference values from [difficulty](#difficulty), which were not measured again at the same time:

| Place | Before | After |
|---|---|---|
| Open-plan office | 82 of 160 (51%) | 129 of 260 (50%) |
| Server room | 68 of 160 (43%) | 66 of 160 (41%) |
| Canteen | 53 of 160 (33%) | 53 of 160 (33%) |
| Mail room | 80 of 320 (25%) | 48 of 160 (30%) |
| Archive | 62 of 320 (19%) | 31 of 160 (19%) |
| Executive floor | 48 of 200 (24%) | 30 of 160 (19%) |
| Car park | 58 of 320 (18%) | 62 of 260 (24%) |

The runs date from before the fan was merged. No floor changed by more than chance can explain, so damage and number stay as they are. Together with the fan, the bot won 86 of 160 (54%) in the open-plan office.
## Unlocking weapons
- **From the beginning:** stapler, coffee mugs, hole punch and spilled coffee, exactly enough for the four weapon slots. Even fewer would make the first runs all look the same.
- **Office chair:** deal with 300 enemies in one run. **Mass email:** defeat the meeting or the hacker. Sneakers and Magnet are available from the beginning anyway, because they are useful without the weapon too.
- **Rubber band:** promote a weapon. **Potted plant:** survive the day in the open-plan office. **Foam blaster:** 500 enemies in one minute, but only after the first win. Previously the printer and level 20 were enough for the rubber band and potted plant, so almost everything came in one run.
- **Spread over the floors** (Enrico, 2026-12-27): the briefcase comes with the win in the archive, the graphics pen with the win on the executive floor, and "Fully equipped" for the sticky notes only counts after the first win. Gear and characters move along. In return "Clean bill of health" brings €200 and "Clean plate" €300, the wins in the archive and on the executive floor no longer bring money. The car park still brings only money, because no floor follows.
- **Rewards swapped:** "Career ladder" and "Quitting time" now unlock weapons. Their €100 and €200 are now given for "Paper jam cleared" and "Green thumb" instead.
- **Training period:** As long as the office chair or mass email is locked, enemies take 20% less per locked weapon, except in the daily shift. This way the four starting weapons and the later game stay unchanged. The strength is defined as `TRAINING` in `src/data/days.ts`.

Measured on the first run, so without purchases and without achievements (`--weapons start`):

| First run | Smart bot | Random bot |
|---|---|---|
| Before, office chair and mass email included right away | 106 of 240 | 42 of 240 |
| Locked, without training period | 32 of 120 | 4 of 120 |
| Locked, 12% per weapon | 48 of 120 | 11 of 120 |
| Locked, 20% per weapon | 51 of 120 | 13 of 120 |
| Locked, 25% per weapon | 53 of 120 | 12 of 120 |

**New order:** The first run has not become harder, the smart bot won 51 of 120 before and 64 after, the random one 2 and 5 of 60. Over six runs in a row, the smart bot won 141 of 240 before and 127 after, the random one 25 and 15 of 150.

New weapons per run on average, without purchases, measured with a prototype:

| Bot | State | Run 1 | Run 2 | Run 3 |
|---|---|---|---|---|
| smart (40 saves) | before | 4.9 | 0.9 | 0.2 |
| smart (40 saves) | after | 3.5 | 1.2 | 0.6 |
| random (25 saves) | before | 2.8 | 1.4 | 1.0 |
| random (25 saves) | after | 2.4 | 0.6 | 0.6 |

Anyone who wins the very first run still usually gets five weapons at once (18 of 40). After six runs, the random bot was missing the potted plant in 13 of 25 saves and the foam blaster in 19, before that in one each.

**Spread over the floors:** Measured on 2026-12-27 with a bot that plays whole saves, always on the highest open floor, with a random unlocked character, and buys the cheapest upgrade. Before, "Clean bill of health" came with the first win in all 13 saves, and the last three floors brought no weapon.

| Smart bot, 8 runs per save | New weapons in run 1 | Most in one run |
|---|---|---|
| before (5 saves) | 4.8 | 7 |
| after (12 saves) | 3.5 | 5 |

The upper floors did not become harder without these weapons. Smart bot, office clerk, no purchases, with the weapons someone has on arriving there:

| Place | Before | After |
|---|---|---|
| Mail room | 17 of 80 | 22 of 80 |
| Archive | 15 of 80 | 14 of 80 |
| Executive floor | 13 of 80 | 16 of 80 |

## Small bonuses
With four weapons, four pieces of gear and all promotions, everything is full from about level 44. After that, every level up only offered the sandwich.

- **Three bonuses without a limit:** Gold Star (2% damage), Shortcut (1% speed) and Comfort Cookie (5 health). They only apply to the current run and add up instead of multiplying.
- **Only as filler:** They only come when fewer than two normal offers are left. The sandwich always stays as the last card.
- **Difficulty:** stayed the same. The smart bot won 59 of 100 runs in the open-plan office before and 55 after. On a normal day it collects at most seven bonuses and usually none at all, there are only more in overtime.
- **Four more** (Enrico, 2026-12-30, from six suggestions): Energy Bar (weapons recharge 2% faster), Four-Leaf Clover (2 points more chance of critical hits), Fresh Air (0.1 health per second) and Top Priority (3% damage to bosses). Energy Bar and Four-Leaf Clover were suggested with 1%, but then they would only have been worth half a Gold Star. The bars divide the pause instead of shortening it, so it never reaches zero. Not chosen: less damage taken and more pay.
- **Difficulty with seven bonuses:** they come too rarely to change it. In 40 runs each, 5 had any in the open-plan office (at most three), and 12 on the executive floor with all upgrades, end of quarter and stress 5 (at most seven). The smart bot won 36 of 100 in the office before and 46 after, and 3 and 9 of 40 on the executive floor. With so few bonuses, most of that has to be chance.
- **Icons** (Enrico, 2026-12-30): shown during the run and when pausing, like weapons and gear, in the colours of their sticky notes. The number is how often one was picked, the explanation names the total. In the run they stand in a row of their own above weapons and gear, because all of them side by side fit neither a phone nor next to the bar of the boss. That bar and the round buttons move up as soon as there is a small bonus. The sidebar when picking shows them too.

## Workshop
Two variants of every starting weapon that play differently but are about as strong (Enrico, 2026-12-26). The full plan with all values is in [phase 006](phase-006-workshop.md), the values stand in `VARIANTS` in `src/data/weapons.ts`.

- **Opening:** per character, by surviving a day with them. Each variant costs €300 once, switching is free.
- **Where it counts:** only for the own starting weapon, on workdays and in the boss marathon. The daily shift always uses the original.
- **All levels:** The factors also apply to the promotion. The promoted single-hole punch therefore still shreds in all directions.
- **Aim:** at most 8 percentage points more or less wins than the original with the same character.

Measured on 2026-12-26 with the smart bot on the normal day in the open-plan office, without purchases and with version 0.1.102. The standard error of a difference is 6 to 8 percentage points:

| Weapon | Original | First variant | Second variant |
|---|---|---|---|
| Stapler | 82 of 160 (51%) | Heavy-Duty Stapler 34 of 60 (57%) | Plier Stapler 51 of 100 (51%) |
| Coffee Mugs | 61 of 160 (38%) | Espresso Cups 36 of 100 (36%) | Jumbo Mugs 34 of 100 (34%) |
| Hole Punch | 49 of 160 (31%) | Single-Hole Punch 21 of 60 (35%) | Confetti Cannon 36 of 100 (36%) |
| Spilled Coffee | 80 of 160 (50%) | Ristretto 51 of 120 (43%) | Filter Coffee 45 of 100 (45%) |

The other nine weapons were measured on 2026-12-27 in the same way, with version 0.1.109 and its harder open-plan office:

| Weapon | Original | First variant | Second variant |
|---|---|---|---|
| Office Chair | 37 of 60 (62%) | Rolling Stool 38 of 60 (63%) | Wing Chair 34 of 60 (57%) |
| Mass Email | 81 of 160 (51%) | Urgent Email 57 of 100 (57%) | Newsletter 28 of 60 (47%) |
| Laser Pointer | 64 of 160 (40%) | Pointer Stick 24 of 60 (40%) | Cross-Line Laser 45 of 100 (45%) |
| Rubber Band | 54 of 160 (34%) | Canning Ring 56 of 160 (35%) | Hair Tie 19 of 60 (32%) |
| Potted Plant | 67 of 160 (42%) | Cactus 40 of 100 (40%) | Ivy 21 of 60 (35%) |
| Foam Blaster | 74 of 160 (46%) | Precision Blaster 52 of 100 (52%) | Bouncy Blaster 47 of 100 (47%) |
| Briefcase | 63 of 160 (39%) | Hard-Shell Case 23 of 60 (38%) | Laptop Bag 46 of 100 (46%) |
| Sticky Notes | 91 of 160 (57%) | Flip Chart Sheets 49 of 100 (49%) | Page Flags 36 of 60 (60%) |
| Fan | 56 of 160 (35%) | Handheld Fan 36 of 100 (36%) | Wind Machine 36 of 100 (36%) |

- **Adjusted while measuring:** Values were changed until a variant met the aim, the table shows only the final ones, so they look a little closer to the original than they may be. Page Flags with slightly less damage (×0.65 and ×0.68) won 93 of 200 (47%), the Canning Ring without the longer pause (damage ×1.55) 77 of 160 (48%).
- **What makes a variant strong:** reach and hitting all around count much more for the bot than damage. The first Jumbo Mugs (35% more radius, 60% more damage) won 35 of 60, the first Confetti Cannon (60% more confetti, 20% longer pause) 34 of 60.
- **The bot does not aim.** In human hands the Single-Hole Punch is probably stronger than measured, the Confetti Cannon and the Precision Blaster, which aims by itself, weaker.
- **Repeat** with `node tests/simulation.ts --rounds 100 --character intern --variant jumbo`.

### Drawings
Every variant has a drawing of its own (suggested by Claude, commissioned by Enrico on 2026-12-30). It shows in the HR office, on the cards, in the equipment and during the run. The details were chosen by Claude:

- **Own shots too:** staples, darts, sticky notes and syringes look different, the Single-Hole Punch cuts stars, the Confetti Cannon scatters strips, and Ristretto and Filter Coffee have puddles of their own.
- **Super weapons keep one drawing** per weapon, in the colour of the variant (`c` in `VARIANTS`). Weapons without a drawing for the super weapon, such as the plant, keep that of the variant.
- **Gold covers every drawing,** as before.
- **Same size as before,** the pictures change nothing about the rules or the difficulty.

## Materials
Every floor has a material that strengthens the starting weapons (Enrico, 2026-12-27). The full plan is in [phase 008](phase-008-materials.md), the values stand in `src/data/materials.ts`.

- **Confirmed by Enrico:** only for the own starting weapon, material is kept after a loss, it comes from bosses and find spots instead of ordinary enemies, nothing in the daily shift.
- **Find spots:** 1, 2 and 3 pieces at 10:30, 13:30 and 16:30, so that quitting early is not the fastest way. The circle needs 2.5 seconds inside, walking around in it is fine. That way "No stopping" of the parking attendant does not get in the way.
- **Clear of dangers:** no cables, soup, tray lanes, belts, revolving doors or car lanes in the circle. `tests/check.ts` walks to spots on every floor.
- **Saved at once:** closing the game costs nothing that is already collected.
- **Difficulty:** With find spots the smart bot, which walks to them, won 84 of 160 runs on the normal day in the open-plan office, without them 93 of 160 (measured on 2026-12-27). The standard error of the difference is 6 percentage points, so it can be chance, and the target is 50%. It collects 6.1 pieces per run, including lost ones. The other floors have not been measured.
- **Tiers I and II:** tier I brings 15% more damage, tier II 30% more damage and 10% shorter pauses, mugs circle faster instead. The values are in `TIERS`, and `weaponLevel` and `weaponPause` apply them to the original and every variant.
- **Strength of tier II:** Smart bot, normal day in the open-plan office, no purchases, measured on 2026-12-27: stapler 92 of 160 wins with tier II, 68 of 160 without. Mugs 42 of 100 with, 32 of 100 without. The standard error of the difference is about 6 to 7 percentage points. That is already about what phase 008 plans for tier III, so tier III should mainly play differently and add little strength.
- **Tier II at stress 5:** End of quarter with all upgrades, stapler, open-plan office: 70 of 100 wins with tier II, 43 of 100 without. So fully developed saves need stress levels 6 to 8 (step 4 of phase 008).
- **Tier III:** 20 pieces of both materials and 3 golden stamps. Same damage and pauses as tier II, because that one is already strong, plus an effect of its own per weapon (`SPECIALS`). It lasts for all levels including the promotion and works with every variant.
- **Strength of tier III:** Smart bot, normal day in the open-plan office, no purchases, originals from the workshop, 100 runs each on 2026-12-27, wins without a tier and with tier III: hole punch 34 and 51, spilled coffee 33 and 52, office chair 52 and 72, laser 44 and 58, rubber band 36 and 59. With the stapler 56 (68 of 160 without), with the mugs 47 (32 without). The standard error of a difference is about 7 percentage points. The mass email first had a second wave after every third one and won 63 instead of 34, with every fifth one 59. So most of it comes from the damage and pauses of tier II, not from the effect. Potted plant 38 and 60, foam blaster 47 and 68, briefcase 46 and 54, sticky notes 52 and 74, fan 39 and 56.
- **Needed by floor:** The first floor's material is needed most and the last floor's least over all weapons (Enrico, 2026-12-27): 315, 295, 265, 240, 195, 150 and 140 pieces with 20 weapons from the open-plan office to the car park. The prices are the same for every weapon, only the materials of the weapons are chosen for it (`TIER_MATERIALS`). `tests/check.ts` reports a new weapon that breaks the order.
- **Achievements:** six for materials and tiers (idea by Enrico, 2026-12-27, names, conditions and rewards are suggestions by Claude): first find spot €100, material from every floor €400, first golden stamp €300, first tier I €100, first tier III €500, all weapons at tier III €1,000. Used up materials stay in the save with 0, so they still count for "Stocktaking".

### Materials trader
Below the materials in the HR office, a trader sells single pieces for money (commissioned by Enrico on 2026-12-31), so that money stays useful once the shop is empty. The values are suggestions by Claude and stand in `TRADER` in `src/data/materials.ts`, the rules in `src/game/trader.ts`.

- **First price:** €200 for paper clips, €250 copper cable, €300 stainless steel, €350 parcel tape, €400 sealing wax, €450 gold leaf and €500 motor oil, with the same factors as the pay. The backlog had €160 to €400, from before the [higher prices in the shop](#upgrades-in-the-office-shop).
- **Compared with the pay:** The first piece costs about a sixth of a win with all upgrades on the same floor, and more than a quarter without any. A win brings around ten pieces anyway, so the trader fills gaps and does not replace collecting.

| Floor | Upgrades | Pay per win | First piece |
|---|---|---|---|
| Open-plan office | none | €698 (9 wins) | €200 |
| Open-plan office | all | €1,220 (6 wins) | €200 |
| Car park | all | €3,069 (6 wins) | €500 |

  Measured on 2026-12-31 with the smart bot and the office clerk on the normal day without stress. The other floors were not measured, their prices follow the same factors.
- **Rising prices:** Every piece doubles the price of its material only, for paper clips €200, €400, €800 and €1,500. Rounded like the shop, in steps of 50 and from €1,000 in steps of 500.
- **Falling prices:** Every run of at least three minutes halves all raised prices once, won or lost and in every mode. Shorter ones do not count, otherwise starting and quitting would be enough.
- **Only what was found before,** used up counts too, so nobody skips a floor. No golden stamps, they stay a reward for high stress.

## Floors
- **Everything per floor in one place:** Pay, bosses, own enemies and achievements are in `PLACES` in `src/data/days.ts`. The code does not ask for individual floors, except for the open-plan office as the normal case.
- **Winning in the server room:** It brings the achievement "Update postponed", which unlocks the [fan](#fan) and the canteen.
- **Canteen:** Dining tables, soup, trays and the head cook are finished, the dishwasher and queue replace the printer and meeting. It pays 50% more and appears in about 10% of the daily shifts. Soup does no damage, but makes the player and enemies slide. Trays hit both. Every normal enemy has a counterpart with the same values, only the soup tureen additionally leaves a small puddle.
- **Difficulty of the canteen:** With the first values, the smart bot won 55 of 160 runs, with fewer tables, less damage and a weaker head cook 46 of 105. With the dishwasher and queue it stayed at 46 of 108, with its own enemies it was 104 of 200 (56 and 48 of 100 each). With 19,500 instead of 17,500 health for the head cook it is 98 of 200, so about 6 percentage points less than in the server room (176 of 320). The bot does not dodge the soup wave, puddles and trays, but it does dodge the ladle strike.

- **Mail room:** Conveyor belts carry the player and enemies at 70 pixels per second, slower than the slowest character while slowed down. Flying enemies, bosses, a rolling player and XP stay where they are. Parcels fall out of chutes onto marked spots. It pays 75% more, opens with a win in the canteen and appears in about 10% of the daily shifts. Every normal enemy has a counterpart with the same values. Details are in [phase 003](phase-003-mail-room.md).
- **Pneumatic tube:** Replaces the printer. Nothing can hit it while it is in the floor, but that never lasts longer than 1.2 seconds. The openings are never right under the player.
- **Guard dog:** Replaces the meeting. It aims every leap anew and keeps to the line shown. While it is out of breath it takes 50% more damage. Its bark does no damage, it only pushes, and enemies too. Once defeated, it gets a bone and trots off (`strays` in `game`, only for show).
- **Parcel sorting machine:** Rolls out belts that pull the player in, drops fragile parcels that burst, and sweeps a beam across a quarter of the room. On its belts the normal ones have no effect, both together could be faster than the player.
- **Archive:** Three staggered rows of shelves per 460 pixels leave aisles of about 110 pixels, every third row of the map is a reading room without shelves. It pays twice as much as the open-plan office and opens with a win in the mail room. It appears in about 10% of the daily shifts, and every normal enemy has a counterpart with the same values. Details are in [phase 004](phase-004-archive.md).
- **Light in the archive:** It is always bright around the player, further away enemies remain visible as outlines with glowing eyes. Ceiling lamps switch on for the player, the paper clip thief, the copier, the four colleagues and bosses, never for ordinary enemies. The darkness changes no rule, looks the same with every effects setting, and all warnings are drawn on top of it (`src/graphics/gloom.ts`).
- **Enemies in narrow aisles:** They walk all the way past a shelf (`narrow` in `src/game/map.ts`). Otherwise they turned back too early, and 20 of 144 never reached a player who stood still. With the current shelves it is 5 of 144. In the server room it is still 22 of 144, because the change would make that floor harder.
- **Rolling shelf:** Replaces the printer. Two shelf walls come one after the other from both sides, with the gap once above and once below the middle. The gap always overlaps the player's aisle, so no shelf blocks the way to it, and the time between the walls is enough for the slowest character while slowed down. With a second boss because of stress, walls never come together with other walls, bars or the deadline.
- **Data protection officer:** Replaces the meeting. Black bars hurt whoever touches them for three seconds. During the deletion deadline only the green circle is safe. It lies in the player's aisle with nothing in the way, if possible on the side facing away from the boss, who stands still meanwhile, and only comes once the last bar is gone. A dodge roll at the right moment also saves you, as with every other attack.
- **Forgotten archivist:** Index cards fly out and come back, shelves fall across the aisle so that the way out is along it, and during "Lights out" only the real lantern swings and can be hit.
- **Where new floors go:** wherever they fit, not necessarily at the end. Unlocks and achievements may change with that (Enrico, 2026-12-26).
- **Executive floor:** Marble makes the player and enemies 20% faster, revolving doors carry both along. It pays 125% more than the open-plan office and opens with a win in the archive. It appears in about 10% of the daily shifts, like the server room, the canteen, the mail room and the archive, the open-plan office in about 40%. Every normal enemy has a counterpart with the same values. Details are in [phase 002](phase-002-executive-floor.md).
- **Car park:** Every second row of the map has a lane. Barriers stand along it and open together every 9.5 seconds, after 1.5 seconds of yellow light. Where the cars are depends only on the time, so it can be checked that they never drive through a closed barrier. Headlights reach 1.25 seconds ahead, enough for the slowest character while slowed down. Waiting cars only stand in the way. It pays 150% more than the open-plan office and opens with a win on the executive floor. It appears in about 10% of the daily shifts, and every normal enemy has a counterpart with the same values. Details are in [phase 005](phase-005-car-park.md).
- **Closing credits:** They follow every win in the car park, also in the daily shift, but not in the boss marathon. Everything is settled and saved before they start, so skipping or closing the game costs nothing. The drive home is a function of the seconds alone, so any moment can be drawn and checked. With effects off, or if the device asks for reduced motion, it stands still and only the text moves. New bosses need a line under `credits.fates` in every language, `tests/check.ts` reports a missing one. No names of real people appear.
- **Pay station:** Replaces the printer. The gate follows the player at first and then shows its open side for half a second, always one without furniture in the way. The arms stop the player and normal enemies, only a dodge roll gets through. The last coin lands before the arms open.
- **Parking attendant:** Replaces the meeting. "No stopping" only counts whether the player steers, so nobody gets hurt for being stuck on something, and it takes 0.7 seconds of standing still, which leaves time to put the finger back on the screen after a pick. Wheel clamps slow down without damage and catch normal enemies too.
- **The boss's company car:** Down to 30% of its health it drives, then the boss gets out and fights as in the open-plan office. A strong hit cannot skip the second part. Skid marks are as slippery as soup, the wreck stops his briefcases.
- **Executive board:** The boss of 17:00 consists of three members with 6,000 health each. The one who has the floor attacks and is fully vulnerable, only a quarter of the damage gets through to the others. The day is won once all three are defeated, other bosses in the room do not matter.
- **Paper shredder:** Replaces the printer. Its suction pulls the player at 125 pixels per second at most, so walking away always works. Enemies that get into it are defeated normally and drop their XP. It gives back all XP it swallowed, also when it is defeated. XP that is already flying to the player is left alone.
- **Golf cart:** Replaces the meeting. It steers slowly and drives on when it is close, which gives the wide curves. Dashed lines show where the golf balls will fly, they bounce once off the edge of the standard view like the office chair.
- **Difficulty with these two:** The first values gave 47 of 80, because the bosses also clear away enemies. With a faster cart, more balls and less damage to enemies it is 86 of 160 (54%).

## Foam blaster
- **Name:** Enrico's idea of a Nerf gun. "Nerf" is a registered trademark, hence the neutral name, "Schaumstoffblaster" in German.
- **Difference to the stapler:** It does not aim by itself but by the walking direction. In return, the darts bounce on to other enemies.
- **Unlocking:** 500 enemies in one minute after the first win, together with the Spare Magazine. Even the random bot almost always managed the originally planned 100 in the first minute of play. Copies made by the copier do not count. In the first run (measured before the thief and copier), the smart bot reaches 500 in 21 of 30 runs, usually shortly before 14:00, the random one in 4 of 30.
- **No training period:** As long as it is locked, runs are as before, so nothing is missing that would need balancing.
- **Spare Magazine:** The stapler and rubber band only get one more shot at levels 1, 3 and 5. At every level, the day would have become too easy for the random bot.

Measured in the open-plan office with all weapons, office clerk:

| State | Smart bot | Random bot |
|---|---|---|
| Before | 110 of 200 | 25 of 320 |
| Spare Magazine at every level for all | 104 of 190 | 47 of 320 |
| Built in | 58 of 100 | 19 of 200 |
| Built in, plus thief and copier | 53 of 100 | 8 of 100 |

## Briefcase
- **Boomerang:** It flies to the nearest enemy, turns around and hits everyone once on each way.
- **Wheeled Suitcase:** drags enemies along only on the way out, so away from the character. On the way back it would bring them right to the character's feet. It does not drag bosses.
- **Colour:** turquoise, so that it is not confused with the brown briefcases the boss throws.
- **Unlocking:** winning in the archive, see [unlocking weapons](#unlocking-weapons). Until 2026-12-27 it was the achievement "Clean bill of health", which now brings €200.
- **File Cart:** Cases, chairs, staples, darts and confetti get 10% bigger per level.
- **Strength:** With the first values (16 damage every 1.5 seconds) the sales rep won only 25 of 120 runs, so the briefcase now starts with 24 damage every 1.05 seconds. Another 15% more damage at the start hardly helped (67 of 160).

Measured in the open-plan office with all weapons, office clerk:

| State | Smart bot | Random bot |
|---|---|---|
| Before | 110 of 200 | 15 of 160 |
| With the briefcase | 60 of 100 | 18 of 160 |
| plus the colleague with a cold and micromanager | 43 of 70 | not measured |

## Sticky notes
Commissioned by Enrico on 2026-12-26, values and details chosen by Claude. The constants are in `STICKY` in `src/data/weapons.ts`.

- **What they do:** Each note flies to another enemy, preferably one without a note, slows it down and bursts after 1.2 seconds. The burst also hits everyone nearby. If the enemy is defeated beforehand, the note bursts right away, so no shot is wasted.
- **Bosses:** are hurt but not slowed down, otherwise they would be slow all the time. Several notes can stick to one.
- **Paper Chaos:** every burst sends two notes on to neighbours. Those do not spread again, and there are never more than 90 notes.
- **Highlighter:** 6 percentage points more chance of critical hits per level, on top of the 8% everyone has, and at level 5 also [critical damage](#critical-damage). It helps every weapon, at level 5 by about 28% more damage on average, about half as much as the Tie Pin. With the critical damage it is about 37%.
- **Colour:** pink, so that nobody takes them for the yellow sticky notes among the enemies.
- **Unlocking:** three pieces of gear at level 5 in one run, with the achievement "Fully equipped", since 2026-12-27 only after the first win, see [unlocking weapons](#unlocking-weapons). The smart bot managed it in 12 of 30 runs in the open-plan office, the random one in 3.
- **Status effects:** Being stuck is one of the eight [status effects](#status-effects).

Measured with the smart bot and the office clerk, all weapons, without purchases. The differences are within chance, so the floors stay as they are:

| Place | Before | After |
|---|---|---|
| Open-plan office | 45 of 100 | 51 of 100 |
| Server room | 68 of 160 | 45 of 120 |
| Canteen | 50 of 160 | 68 of 260 |
| Mail room | 80 of 320 | 37 of 120 |
| Executive floor | 73 of 320 | 31 of 120 |

The run in the open-plan office still had the first values, with 4 to 9% more damage at levels 1 to 3. With them and with 90 health and 10% critical hits, the project manager won 50 of 80 runs. Built in with 85 health and 8%, it is 69 of 120 (57%), between office clerk and janitor.

## Fan
Commissioned by Enrico on 2026-12-26, values and details chosen by Claude. The constants are in `FAN` in `src/data/weapons.ts`.

- **What it does:** Every gust is a cone that starts at the player and runs outwards. The first one blows at the nearest enemy, further ones are spread evenly in a circle. It hits everyone in it once and shoves them away. Gusts of one volley share whom they hit, otherwise an enemy right in front of the player would get all of them at once.
- **Bosses:** are hurt, but hardly shoved, as with every weapon.
- **Extension Cord:** 15% more knockback per level, for every weapon, so that it is not useless without the fan. Knockback is a value of its own in the table when pausing.
- **Air Conditioning:** freezes for one second. Frozen enemies neither move nor attack and do no damage on contact. After thawing they cannot be frozen again for two seconds, otherwise they would never move. Bosses do not freeze.
- **Not a status effect:** Only the super weapon freezes, so the card of the fan would promise something it cannot do yet. That is why no weapon deals more damage to frozen enemies.
- **Unlocking:** winning in the server room, with the existing achievement "Update postponed". It now brings the weapon instead of €250, as with the other weapons. Whoever already has the achievement gets the fan right away.
- **Building engineer:** 40% more knockback and 5 more health.

Measured with the smart bot, all weapons, without purchases. The differences are within chance, so the floors stay as they are:

| Place | Character | Before | After |
|---|---|---|---|
| Open-plan office | Office clerk | 82 of 160 (51%) | 45 of 80 (56%) |
| Open-plan office | Building engineer | | 39 of 80 (49%) |
| Server room | Office clerk | 74 of 160 (46%) | 60 of 160 (38%) |
| Executive floor | Office clerk | 37 of 160 (23%), earlier measurement | 35 of 160 (22%) |

## Rubber duck and graphics pen
Commissioned by Enrico on 2026-12-27 together with the developer and the graphic designer, values and details chosen by Claude. The constants are in `DUCK` and `PAINT` in `src/data/weapons.ts`.

- **Rubber Duck:** the first companion. Each duck picks an enemy near the player, preferably one no other duck is after, and squeaks when it gets there. The squeak hurts everyone around. Ducks hop over furniture, otherwise they would get stuck in the aisles of the archive. If they fall too far behind, they are brought back.
- **Graphics Pen:** the way you walk decides about the damage. The whole trail hurts at the same moment and everyone in it once, so overlapping paint is not stronger. It also slows down, because without that the bot died early (13 of 80 wins).
- **Fill Tool:** a loop closes when the trail comes back to an older part of itself. It hits everyone inside with four times the damage. Walking back and forth fills nothing. The bot does not walk loops on purpose, so in human hands the pen is probably stronger than measured.
- **Energy Drink and Print Approval:** new effects, so that both are useful without their weapon: the dodge roll recharges 7% faster and all weapons deal 9% more damage to bosses, per level.
- **Unlocking:** the duck with "Password changed" instead of €150, the pen by winning on the executive floor since 2026-12-27, see [unlocking weapons](#unlocking-weapons). Before that it came with "Clean plate", which now brings €150 again.
- **More weapons, fewer matches?** With 15 instead of 13 weapons, promotions stay as frequent: 1.67 instead of 1.73 per run (160 and 120 runs), at least one in 58% instead of 56% of the runs.

Measured on 2026-12-27 with the smart bot in the open-plan office on the normal day, all weapons, without purchases:

| Character | Won |
|---|---|
| Office clerk, 13 weapons | 141 of 280 (50%) |
| Office clerk, 15 weapons | 72 of 160 (45%) |
| Developer | 41 of 80 (51%) |
| Developer, Ducklings | 30 of 60 (50%) |
| Developer, Giant Duck | 45 of 80 (56%) |
| Developer, tier III | 51 of 80 (64%) |
| Graphic designer | 89 of 220 (40%) |
| Graphic designer, Fineliner | 18 of 60 (30%) |
| Graphic designer, Broad Brush | 23 of 60 (38%) |
| Graphic designer, tier III | 42 of 120 (35%) |

Tier III of the pen shows no gain over a whole day, which is within about one standard error (5 to 6 percentage points). In runs of 240 seconds with the pen as the only weapon, 21 instead of 14 of 30 runs survived, with only the duck 30 instead of 21, so the tier does work.

The difference for the office clerk is within chance, so the floors stay as they are. The other floors have not been measured again.

## Mop and desk bell
Commissioned by Enrico on 2026-12-27, values and details chosen by Claude. The constants are in `MOP` and `BELL` in `src/data/weapons.ts`.

- **Mop:** the first real melee weapon. It swings in a half circle towards the nearest enemy, hits everyone in it once and shoves them away. Its reach is short, so it deals more damage per hit than the fan.
- **Floor Polisher:** goes all the way round and leaves a wet spot that slows down whoever walks through it, except for bosses and flying enemies.
- **Desk Bell:** lands towards the nearest enemy, at most 150 pixels away, rings for 1.5 seconds and then bursts. Enemies within 2.2 times the reach of the burst walk to it instead of to the player, even during the fire alarm. Bosses, guests of the queue and frozen enemies don't listen. Enemies on their way still hurt on contact.
- **Reception Gong:** bursts three times and keeps luring until the last one.
- **Wet Floor Sign:** enemies within 170 pixels are 5% slower per level, bosses are not. **Visitor Badge:** 0.05 seconds longer invulnerable after a hit per level, on top of "Dismissal protection". Both help with every weapon.
- **Unlocking:** defeating the dishwasher in the canteen brings the mop instead of €150, winning in the mail room the desk bell instead of €350. Whoever already has the achievement gets the weapon right away.
- **Cleaner:** 25 more health and 5% more speed, because the mop only works up close. **Receptionist:** 40% more pickup range and one more dismissal, but 10 less health. The dismissal counts in the daily shift too, as it belongs to the character, but like the free one it brings no pay when it is left over.
- **Status effects:** the mop and the wet floor make enemies wet, the bursting bell stuns them, see [status effects](#status-effects). Being lured is not a status.

Measured on 2026-12-27 with the smart bot in the open-plan office on the normal day, without purchases, with 13 to 15 weapons in the game:

| Weapon | Original | First variant | Second variant |
|---|---|---|---|
| Mop | 45 of 100 (45%) | Broom 32 of 60 (53%) | Feather Duster 30 of 60 (50%) |
| Desk Bell | 71 of 160 (44%) | Cowbell 23 of 60 (38%) | Bicycle Bell 25 of 60 (42%) |

- **Adjusted while measuring:** the first mop (reach 100, damage 20, pause 1.1 at level 1) won 22 of 60 (37%) and often lost before noon, one with reach 115, damage 22 and pause 0.95 won 65 of 100. The values built in lie in between.
- **17 weapons, open-plan office:** the office clerk won 48 of 100, the target is 50%.
- **17 weapons, executive floor:** now below its target of 20 to 25%. It won 41 of 160 (26%) with the 13 weapons before, 29 of 160 (18%) with the rubber duck and the graphics pen, and 40 of 260 (15%) with all 17. Each step alone can be chance, from 13 to 17 it hardly is. Damage 1.45 instead of 1.52 did not help (25 of 160, 16%), so nothing was adjusted. The cause is not known. The other floors have not been measured with 17 weapons.
- **Tier III of both weapons** has not been measured.

## Syringe and flashlight
Commissioned by Enrico on 2026-12-27, values and details chosen by Claude. The constants are in `SYRINGE` and `LIGHT` in `src/data/weapons.ts`.

- **Syringe:** every one flies to another enemy, the nearest first, and goes through one or two more. It heals 0.2 to 0.3 health on its first hit, so more enemies in its way don't heal more. The player sees a green number once 2 health have added up.
- **Jet Injector:** four syringes in quick succession, and the vaccine hits everyone within 62 pixels of an enemy hit for half the damage.
- **Flashlight:** always on, shines the way you walk and turns along quickly. Whoever is in the cone takes damage several times a second and is dazzled: they walk at 55% speed, and their next attack does not get any closer. Bosses take the damage but keep their speed and their attacks.
- **Floodlight:** a second cone behind you, wider and further.
- **In the dark:** during the power cut and in the archive the cone lights up the floor. That only changes what you see, like the lamps there.
- **First Aid Kit:** every new level heals 3 more health per level of the gear, on top of the 4 everyone gets. **Security Camera:** 20% more damage per level to enemies with full health, bosses included, so only on the first hit.
- **Unlocking:** defeating the queue in the canteen brings the syringe instead of €175, defeating the guard dog in the mail room the flashlight instead of €200. The first win therefore brings no more weapons than before. Whoever already has the achievement gets the weapon right away.
- **Company doctor:** heals 0.3 health per second and gets 10% more experience, but has 10 less health. **Security guard:** 20 more health and 5 percentage points more critical hits, but 5% slower.
- **Status effects:** the flashlight dazzles, the syringe makes drowsy, see [status effects](#status-effects).

Measured on 2026-12-27 with the smart bot in the open-plan office on the normal day, without purchases, all 19 weapons and the new [cards when levelling up](#cards-when-levelling-up):

| Weapon | Original | First variant | Second variant |
|---|---|---|---|
| Syringe | 73 of 100 (73%) | Insulin Pen 41 of 60 (68%) | Horse Syringe 44 of 60 (73%) |
| Flashlight | 59 of 100 (59%) | Headlamp 38 of 60 (63%) | Long Torch 46 of 60 (77%) |

- **For comparison:** the office clerk won 66 of 100.
- **Adjusted while measuring:** the first flashlight (reach 150, angle 55, damage 13 at level 1) won only 46 of 100. The bot runs away from enemies and so shines past them, people can aim the cone better.
- **Executive floor:** the office clerk won 36 of 100 with 19 weapons, compared with 34% with 17. More weapons no longer make this floor harder.
- **Not measured:** tier III of both weapons, the other floors, and all floors with the appraisal and the giant moth. No floor was adjusted, all of them will be in a separate step.

## Typewriter
Weapon and character number twenty, suggested by Claude and commissioned by Enrico on 2026-12-30. Set by the commission: the typewriter with its bell and carriage, the teleprinter with the paper strip, a slower character with more experience, and enemies walking backwards for five seconds. All numbers, the unlocking, the gear, the variants and the status effect were chosen by Claude. The constants are in `TYPE` in `src/data/weapons.ts`.

- **Typewriter:** stands on the floor and types at the nearest enemies, one letter at a time. After 14 letters the bell rings, and the carriage shoves everyone around it away. Then the machine moves to the player, also when they are too far away or nobody is within reach.
- **Teleprinter:** never pauses, and lays a strip of paper around itself that slows down everyone on it.
- **Correction Fluid:** 16% more damage per level to enemies below half of their health, the counterpart to the Security Camera.
- **Unlocking:** the first golden stamp brings the typewriter instead of €300. It takes a win at stress 3 or higher, so it comes late and adds no weapon to the first wins. The retiree joins after a day survived with the promoted weapon, like most others.
- **Retiree:** 15% slower, 25% more experience.
- **The good old days:** bosses are not affected, attacks being prepared are cancelled.
- **Highest tier:** in every third line each letter flies twice.
- **Daily shift:** one more character changes who is on duty on which day.

Measured on 2026-12-30 with the smart bot in the open-plan office on the normal day, without purchases and with all 20 weapons:

| Retiree with | Won |
|---|---|
| Typewriter | 53 of 100 (53%) |
| Portable Typewriter | 36 of 60 (60%) |
| Golf Ball Typewriter | 37 of 60 (62%) |
| Typewriter and special ability | 27 of 60 (45%) |

- **For comparison:** the office clerk won 43 of 100 with the new weapon and gear on offer, 45.2% before ([640 runs](#even-levels-measured)). So the office did not change noticeably.
- **Adjusted while measuring:** with damage ×0.6 the Portable Typewriter won 26 of 40, with a pause of ×1.7 the Golf Ball Typewriter won 17 of 40. The standard error of a difference is about 8 percentage points, so the Golf Ball Typewriter, 9 points above the original, may still be slightly too strong.
- **The special ability does not help the bot.** The difference can be chance. Enemies walking backwards also bring no experience, and people will save it for when they are surrounded.
- **Not measured:** the other floors, tier III, stress levels, and the ability on the harder floors. No floor was adjusted.

## Status effects
Suggested by Claude together with the sticky notes, commissioned by Enrico on 2026-12-26. The values are in `STATUS` and `WEAK_POINT` in `src/data/weapons.ts`.

| Status | Caused by | What it does | 25% more damage from |
|---|---|---|---|
| Stuck | Sticky Notes, as long as a note sticks | slows down | Stapler, Hole Punch |
| Scalded | Spilled Coffee, 2 seconds after leaving the puddle | keeps burning with 30% of the puddle's damage | Potted Plant, Laser Pointer |
| Confused | Mass Email, 1 second | stumbles in a random direction | Rubber Band, Office Chair |
| Dazzled | Flashlight, 0.6 seconds | 55% speed, attacks don't get closer | Coffee Mugs |
| Wet | Mop and wet floor of the Floor Polisher, 2.5 seconds | slides twice as far when pushed | Fan |
| Stunned | Desk Bell when it bursts, 0.5 seconds | stands still and hurts nobody | Briefcase |
| Marked | Graphics Pen, 2 seconds | 15 percentage points more critical hits | Foam Blaster, Typewriter |
| Drowsy | Syringe and its vaccine, 3 seconds | deals 30% less damage to the player | Rubber Duck |

- **Same bonus for every pair:** easy to remember. Several statuses at once do not add up, no weapon benefits from more than one.
- **Bosses:** take the extra damage, burn and get more critical hits when marked. Apart from that the statuses do nothing to them.
- **The last five:** commissioned by Enrico on 2026-12-27, numbers chosen by Claude. With them every weapon belongs to exactly one status, `tests/check.ts` makes sure of it. So a new weapon needs a place in `STATUS`.
- **Limits of the new ones:** the mop does not shove wet enemies further itself, otherwise its card would be wrong from the second swing on. Whoever was stunned is immune for one second, otherwise the gong would hold everyone in place.
- **Display:** red drops above scalded enemies, violet stars around confused ones, the note itself on stuck ones, bright rays above dazzled ones, blue drops on wet ones, sound waves next to stunned ones, a violet outline around marked ones and a Z above drowsy ones. Extra damage has turquoise numbers. The cards of new weapons and the explanations in the sidebar name the matching weapons.
- **The first three in one pull request:** planned were several. This way the floors only had to be measured and balanced once.

Measured with the smart bot and the office clerk, all weapons, without purchases:

| Place | Before | After |
|---|---|---|
| Open-plan office | 50 of 100 | 49 of 100 |
| Server room | 45 of 120 | 45 of 120 |
| Canteen | 68 of 260 | 58 of 160 |
| Mail room | 37 of 120 | 26 of 120 |
| Executive floor | 31 of 120 | 84 of 280 |
| Executive floor, damage 1.52 instead of 1.45, built in | | 48 of 200 |

With the last five, the office clerk won 84 of 160 (53%) in the open-plan office, before 74 of 160 (46%). The other floors have not been measured yet, that follows once after the critical damage value.

The barista won 21 of 80 runs in the open-plan office before and 40 of 80 after, now about as often as the office clerk. The bot does not pick matching weapons on purpose. Players who do will probably gain more, which is not measured. Stress levels, the boss marathon and the performance targets have not been measured again either.

## Characters
- **Sales rep:** carries five weapons but only three pieces of gear (`weapons` and `gear` in `src/data/career.ts`, otherwise `SLOTS` applies). Every promotion needs its gear, so they can promote at most three weapons. The promotion round therefore only asks three of them. With all upgrades, the smart bot managed that in 38 of 60 runs.
- **Five weapons are not too strong:** With four and four slots, the sales rep won 38 of 60 normal runs, with five and three only 76 of 190. With the colleague with a cold and micromanager it was then 35 of 70. So the smart bot misses the fourth piece of gear more than the fifth weapon helps it.
- **Unlocking:** not through money but through their own starting weapon. The intern, accountant and barista join as soon as their weapon is promoted, because those are available from the beginning. For the others, you also have to survive the day with the promoted weapon, no matter on which floor. If the weapon itself has to be unlocked first, that comes first, even if it is already offered in the daily shift. Characters bought earlier or unlocked through old tasks are kept.
- **Order in the HR office** (Enrico, 2026-12-27): roughly as their starting weapons are unlocked, floor by floor, in the cards and in the statistics. It is `TEAM` in `src/data/career.ts`, a new character has to be put in there. The order of `CHARACTERS` stays the one in which they were added, because it decides who is on duty in the daily shift.
- **Progress in the details** (Enrico, 2026-12-29): highest stress level won, different workdays survived and tier of the starting weapon, for every character that is unlocked. Only the weapon tier belongs to the character anyway. Stress stays unlocked per floor and workdays for the whole save, otherwise every character would start from zero on all floors (suggested by Claude, not yet confirmed). `wins` in the save remembers it per character, because the statistics only keep the last 500 runs. The daily shift does not count, as for stress. The cards of the floors show the stress level unlocked there (Enrico, 2026-12-29).
- **Bonuses and penalties:** The displayed values are calculated from `src/data/career.ts`, compared with the office clerk.
- **Achievements:** "Team spirit" still only requires the first four characters, "Company outing" all of them. If a character is added, anyone who already has it keeps it, everyone else needs the new one too.

The smart bot won in the open-plan office on the normal day without shop purchases:

| Character | Won |
|---|---|
| Janitor | 124 of 200 |
| Working student | 49 of 80 |
| Office clerk | 206 of 360 |
| Gardener | 44 of 80 |
| IT colleague | 41 of 80 |
| Intern | 100 of 200 |
| Barista | 38 of 80 |
| Apprentice | 33 of 80 |
| Sales rep | 76 of 190 |
| Department head | 31 of 80 |
| Accountant | 30 of 80 |

The bot never reshuffles, so it does not use the apprentice's advantage.

**Balancing the janitor and intern:** Before, the janitor won 123 of 160 runs (150 health, 10% less damage) and the intern 95 of 260 (75 health, no additional experience). The intern is deliberately slightly below the office clerk, because a human probably makes better use of their speed than the bot. With the thief and copier this is confirmed: janitor 62 of 100, intern 53 of 100, office clerk 112 of 200. Rejected:

| Character | Variant | Won |
|---|---|---|
| Janitor | 120 health, still 10% less damage | 74 of 100 |
| Janitor | 120 health, no damage bonus | 66 of 100 |
| Intern | 85 health, otherwise as before | 132 of 300 |
| Intern | 90 health, otherwise as before | 90 of 200 |
| Intern | 85 health, +50% pickup range | 78 of 200 |
| Intern | 85 health, +15% experience | 114 of 200 |

100 runs can be deceptive: the intern with +60% pickup range won 59 of 100, with +50% in 200 runs there was no sign of that. So confirm close results with fresh runs.

## Special abilities
Every character has one. Enrico picked the first five from nineteen suggestions by Claude and asked for the other fourteen later the same day (2026-12-30), the one of the [retiree](#typewriter) came with them. Values are in `src/data/abilities.ts` and are assumptions by Claude.

| Character | Ability | Effect | Recharge |
|---|---|---|---|
| Office clerk | Work to rule | 5 seconds without damage, 30% slower | 50 s |
| Barista | Round of coffee | seven puddles all around, 4 seconds 30% faster | 40 s |
| Janitor | Locking up | 6 seconds without new enemies, those nearby stand still | 60 s |
| Developer | Undo | back to the place and health of 4 seconds ago | 45 s |
| Receptionist | Please take a seat | a waiting area lures enemies for 6 seconds | 45 s |
| Retiree | The good old days | all enemies walk backwards for 5 seconds | 55 s |
| Intern | Can I join in? | attracts all paper clips on the map | 40 s |
| Accountant | Cash audit | 8 seconds of double experience from enemies who fall near the player | 45 s |
| IT colleague | Restart | all weapons are loaded at once, projectiles of the enemies vanish | 40 s |
| Department head | Delegating | enemies go for each other for 5 seconds and leave the player alone | 55 s |
| Apprentice | Out of here | three dodge rolls in a row, the normal one stays charged | 30 s |
| Gardener | Rank growth | vines hold enemies nearby for 5 seconds | 45 s |
| Working student | Caffeine rush | weapons reload three times as fast for 5 seconds | 45 s |
| Project manager | Top priority | the strongest enemy takes 2.5 times the damage for 8 seconds | 45 s |
| Building engineer | Air conditioning at full blast | freezes enemies nearby for 4 seconds, even those just thawed | 45 s |
| Graphic designer | Eraser | removes everyone on a wide path in the walking direction | 45 s |
| Cleaner | Caution, wet floor | enemies slide away on a wet spot for 6 seconds | 45 s |
| Company doctor | Sick leave | heals 30% and makes enemies nearby drowsy for 8 seconds | 60 s |
| Security guard | Bag check | dazzles all enemies in the picture for 5 seconds | 45 s |
| Sales rep | Sample case | a random other weapon for 10 seconds | 45 s |

- **Controls:** E, X on a controller, a second round button above the dodge roll on touch screens. Without touch the button is at the bottom right and shows the key.
- **Ready at the start of the run,** and the same for everyone in the daily shift, because no purchase changes anything about it.
- **Bosses:** they only get slower when the janitor locks up, take half the damage from the round of coffee and ignore the waiting area and the good old days. They still come while the doors are locked.
- **Bosses and the later fourteen:** vines and the cold only make them slower, the eraser deals five times the damage of the current graphics pen to them, they don't slide, don't quarrel and don't get dazzled. For top priority they come first, and once the marked enemy is defeated the mark goes to the next one.
- **Out of here** also works while the boss does not want any dodge rolls (seat charge). Its rolls count for the achievement for winning without rolling.
- **Sample case:** only unlocked weapons, at the level of the best own one, at least 3 and never promoted. It takes no slot, cannot be improved, and does not count for performance targets or achievements. In the daily shift the date decides which one it is.
- **Undo never makes health worse,** and a pale figure shows where it leads.
- **The floors are adjusted to it** since everyone has an ability (2026-12-31), see [difficulty](#difficulty). The targets apply with it.
- **Measured** in the open-plan office on a normal day without purchases, 40 runs each (standard error about 8 percentage points):

  | Character | Without | With |
  |---|---|---|
  | Office clerk | 45.2% ([640 runs](#even-levels-measured)) | 20 of 40 |
  | Barista | 8 of 40 | 15 of 40 |
  | Janitor | 27 of 40 | 22 of 40 |
  | Developer | 21 of 40 | 27 of 40 |
  | Receptionist | 12 of 40 | 15 of 40 |
  | Intern | 12 of 40 | 17 of 40 |
  | Accountant | 6 of 40 | 7 of 40 |
  | IT colleague | 17 of 40 | 20 of 40 |
  | Department head | 12 of 40 | 28 of 80 |
  | Apprentice | 10 of 40 | 8 of 40 |
  | Company doctor | 71 of 120 | 31 of 40 |
  | Gardener | | 18 of 40 |
  | Working student | | 17 of 40 |
  | Project manager | | 23 of 40 |
  | Building engineer | | 14 of 40 |
  | Graphic designer | | 12 of 40 |
  | Cleaner | | 17 of 40 |
  | Security guard | | 23 of 40 |
  | Sales rep | | 15 of 40 |

  For the barista to the receptionist that is 68 and 79 of 160 (43 and 49%), so a small advantage at most. No single difference is certain. People will probably choose better moments than the bot.
- **Company doctor:** strong even without the ability. A first comparison of 17 and 31 of 40 looked as if sick leave were far too strong, but 80 more runs without it brought 54 wins, so the 17 were mostly bad luck. Recharging in 90 instead of 60 seconds changed nothing that could be measured (89 of 120), so it stays at 60.
- **Not measured without:** the eight characters with an empty column, because their results are in the usual range.

### Seminars
Enrico wanted something to spend money on once the office shop is empty, picked the seminars from Claude's suggestions and had them built (2026-12-31). They improve the special ability of one character each, so there is a reason to play others too. Values are in `src/data/seminars.ts`. Effects and prices are assumptions by Claude.

- **Three levels:** the first recharges the ability 5 seconds sooner, so all recharge times stay multiples of 5 (Enrico, 2026-12-31), the second improves one of its values, the third brings a special effect.
- **Prices:** €500, €1,500 and €3,000, so €5,000 per character and €100,000 for all 20. The first suggestion was €500, €1,000 and €2,000, from before the upgrades in the shop went from €29,500 to €74,000. A win with all upgrades brings around €2,500 on the middle floors, so a character takes about two wins and all of them about 40. The first level stays below the pay of a single win in the open-plan office (about €730).
- **Level 3 needs a win with the character,** like the workshop.
- **They do not count in the daily shift,** like all purchases.

| Character | Level 2 | Level 3 |
|---|---|---|
| Office clerk | 6 instead of 5 s | no longer slower |
| Intern | clips bring 20% more experience | attracts new clips for 5 more seconds |
| Accountant | 10 instead of 8 s | defeated enemies nearby count twice for the pay, up to 1,000 per run |
| Barista | 9 instead of 7 puddles | 1.5 health per second in an own puddle, also those of the weapon |
| Department head | 6 instead of 5 s | 50% more experience from enemies defeated by others |
| Janitor | 7 instead of 6 s | 30% more damage to enemies who are locked in |
| IT colleague | weapons reload twice as fast for 2 s | vanished projectiles deal four times their damage to their senders |
| Apprentice | 4 instead of 3 rolls | every dodge roll shoves enemies aside |
| Gardener | 6 instead of 5 s | the vines deal half the damage of the current plant twice a second |
| Working student | 6 instead of 5 s | 0.1 s longer per defeated enemy, up to 3 s |
| Project manager | 10 instead of 8 s | the falling target deals 40% of its health to everyone next to it |
| Retiree | 6 instead of 5 s | 3% of their health twice a second for enemies who touch each other |
| Developer | invulnerable for 2 instead of 0.8 s | a copy lures enemies for 4 s |
| Building engineer | 5 instead of 4 s | defeated frozen enemies hurt and slow those next to them |
| Cleaner | 8 instead of 6 s | three times the damage of the current mop for sliding into furniture |
| Company doctor | heals 40 instead of 30% | surplus healing takes damage first for 8 s |
| Security guard | 7 instead of 5 s | dazzled enemies drop a second clip in 15% of the cases, also those of the flashlight |
| Receptionist | 8 instead of 6 s | whoever is still seated at the end loses 40% of their health, except bosses |
| Sales rep | 13 instead of 10 s | choice of two weapons, the game pauses for it |
| Graphic designer | path 80 instead of 62 px to each side | the path stays for 5 s and slows |

- **Different from the first ideas:** the mark of the project manager already jumped to the next enemy and the eraser already removed projectiles without a seminar, so both got something else at level 3.
- **The sales rep has to take one of the two weapons.** Skipping would waste the ability.
- **Measured** in the open-plan office on a normal day without upgrades, with all three seminars. The column without them is mostly from the [table above](#special-abilities), the standard error is about 8 percentage points for 40 runs:

  | Character | Without | All three |
  |---|---|---|
  | Office clerk | 20 of 40 | 18 of 40 |
  | Barista | 15 of 40 | 8 of 40 |
  | Janitor | 22 of 40 | 24 of 40 |
  | Developer | 27 of 40 | 26 of 40 |
  | Receptionist | 15 of 40 | 15 of 40 |
  | Intern | 17 of 40 | 17 of 40 |
  | Accountant | 7 of 40 | 12 of 40 |
  | IT colleague | 20 of 40 | 22 of 40 |
  | Department head | 28 of 80 | 15 of 40 |
  | Apprentice | 8 of 40 | 11 of 40 |
  | Company doctor | 31 of 40 | 33 of 40 |
  | Gardener | 18 of 40 | 20 of 40 |
  | Working student | 17 of 40 | 19 of 40 |
  | Project manager | 49 of 80 | 38 of 60 |
  | Building engineer | 14 of 40 | 22 of 40 |
  | Graphic designer | 12 of 40 | 16 of 40 |
  | Cleaner | 17 of 40 | 16 of 40 |
  | Security guard | 44 of 80 | 40 of 60 |
  | Sales rep | 15 of 40 | 9 of 20 |
  | Retiree |  | 24 of 40 |

  Together that is 45 and 49%, so a small advantage and no reason to adjust the floors. No single difference is certain. These runs still had level 1 at 10% less recharge time, which differs by 2 seconds at most. The security guard won 18 of the first 20 runs, 40 more brought 22 wins.

## Quips of the characters
Enrico wanted the characters to make a funny remark now and then, for example when they have achieved something (2026-12-30), and several different lines per occasion. Occasions, lines and numbers are by Claude.

- **Six occasions:** a boss appears, a boss is defeated, a weapon is promoted, health drops below 30%, the player reaches the birthday cake, and the workday is won. All 20 characters have three lines for each, 360 per language, the same one never comes twice in a row.
- **Rare on purpose:** at most one a minute and not every time, chances in `QUIPS` in `src/data/quips.ts`. Low health counts again only after recovering to half.
- **After a win** the line is on the screen with the result, every time. The result appears a second after the last boss, a bubble would be gone too quickly.
- **Never in the way:** the bubble gives way to signs above the head that matter for the fight and waits until the seal of a promotion is gone.
- **Only for show:** nothing in the rules depends on it, and it can be switched off in the settings.

## Requests of the boss
Enrico picked them from five suggestions (2026-12-30), the details are assumptions by Claude. Values are in `src/data/requests.ts`.

- **A decision in the middle of the run:** the game pauses while the boss is on the phone, after 2.5 seconds of ringing. Accepting makes something harder for 30 to 60 seconds, refusing changes nothing at all.
- **When:** three times a day, around 10:40, 13:15 and 15:40. Every request is over before the next boss. If a boss is still around, the call waits and is dropped when it gets too late (`last` in `CALLS`). None in the marathon and in overtime. The work week has one call a day with times of its own.
- **Failing costs nothing extra:** the reward is gone, and what made it harder has already hurt enough. That is why "Zero defects" doubles the damage of the first hit, otherwise accepting it would be free.
- **Achievement "Yes, boss!"** (idea by Enrico, 2026-12-30): accept all three calls in one run and survive the day, for €150. The requests themselves may fail. A call that is dropped because a boss is still around cannot be accepted, so it does not count. It also counts in the daily shift. Name and reward are suggestions by Claude.
- **Extra pay is not part of the bonus from bosses** (`tips` instead of `bonus` in `game`), because that one counts for the points of the daily shift and the leaderboard checks its limit.
- **Twice as many enemies** bring the experience of all of them, unlike on the open day. At most 450 are around because of it (`CROWD_LIMIT`), for the sake of speed.
- **Difficulty:** if the bot accepts everything, it wins about as often as without requests, so no floor was adjusted. 100 runs each (standard error about 5 percentage points), normal day without purchases. On the right the [640 runs of version 0.1.164](#even-levels-measured):

  | Place | Accepts everything | Without requests |
  |---|---|---|
  | Open-plan office | 46% | 45.2% |
  | Canteen | 26% | 28.4% |

- **Managed by the bot,** both floors together: customer rush 50 of 50, chop chop 70 of 70, cost cutting 61 of 61, seat charge 77 of 77, difficult client 54 of 58, zero defects 20 of 64. Only requests that ended before the run did are counted. The bot does not play more carefully during zero defects, people probably do better.
- **Bot:** it answers at random, also in the nightly run. `--requests` in `tests/simulation.ts` makes it accept or refuse everything, or measures a single request.

## Daily shift
- All characters, weapons and gear appear.
- Character, floor, workday, order of events and upgrade offers depend only on the date. Enemies still appear at random.
- The open-plan office comes up on about half of the days, the server room and canteen on a quarter each. Both can be played there even while they are otherwise still locked.
- Shop purchases don't count, but all weapons are available.
- Mondays are "Monday", the last day of a quarter is "End of quarter".
- New content counts immediately, without a start date. Adding a character, place or weapon therefore also changes the conditions of days already played.

## Display in the game
- **Office things instead of bars:** Enrico chose this together with the desk (2026-12-27). Health, level and kills are on a staff badge with the portrait, experience is a ruler along the top edge, bosses and events have a door sign with a picture. A new event needs a picture in `SIGNS` or `BADGES` in `src/graphics/badges.ts`, a new performance target one in `GOAL_ICONS` in `src/ui/tiles.ts`, `tests/check.ts` checks both.
- **Small screens:** the badge drops name and kills so that it fits next to the clock. In landscape from 640 pixels the door sign is beside the weapons, because above them it would come too close to the player. Checked from 568 × 320 to 932 × 430 pixels.
- **More floor on phones** (Enrico, 2026-12-27, sizes chosen by Claude): below 700 pixels in width or 480 in height the displays are smaller instead of the camera showing more. Hints are a narrow strip right below the bar of the bosses, weapons and gear have no headings and are slightly transparent, the times of the bosses are gone, and in landscape badge, clock and bar share one row. The sound button moved to the pause menu. The button for the dodge roll keeps its size. The longest hint must stay above the player in landscape, the browser tests check that.

- **Arrows at the edge** (Enrico, 2026-12-27, details chosen by Claude): `src/graphics/arrows.ts`. Bosses outside the picture have an arrow with their picture, new bosses get it by themselves. Every arrow shows a small picture of its target (Enrico, 2026-12-30), a group of fast enemies the nearest one. Red arrows with a blinking tip announce racers, queue jumpers and swarms of at least five emails from the same direction, bigger the closer they are. Single emails get none, there are always some around. The arrows keep clear of the displays: `src/ui/hud.ts` measures the visible ones, and an arrow that would get behind one moves closer to the player in the same direction. None gives away the archivist between his lanterns or where the pneumatic tube comes up.

Weapons and gear are at the bottom left in two labelled groups (without labels on phones): weapons square and light, gear round and turquoise. Both fit side by side even on a width of 360 pixels, as long as there are at most eight in total.

- **Values when pausing:** Enrico wanted to see the actual values of the character, weapons and gear instead of only the differences (2026-12-26). The table comes from `STATS` in `src/ui/stats.ts`, a new value there also appears among the bonuses when picking. Explanations list character, shop, gear and small bonuses separately. The cards of the weapons are in `src/ui/weapon-stats.ts`, `tests/check.ts` compares them with the real attacks. Green and red compare with the values without bonuses. Drawbacks from stress, workday and events are not included.
- **Sidebar when picking:** It shows the same icons and below them the sum of all bonuses from character, shop, gear and small bonuses. The comparison is with the office clerk without purchases. Workday and events are not included. Below a width of 1000 pixels it is placed under the cards, the values when pausing under the buttons.
- **Explanation per icon:** on hover, on a phone when tapped. Damage and count are the values with all current bonuses.
- **Cards when levelling up:** Enrico wanted exact values instead of "More damage" (2026-12-26). Up to level 5 the card only shows what changes compared to the current level, for new weapons the description and for a promotion both. The values are created in `weaponChanges` from `s` and `fields` in `src/data/weapons.ts`. Percentages apply to the value of the weapon, bonuses do not change that. Downsides are shown in red, for example −7% damage for the second laser beam. Not shown is that plants that live longer are also placed correspondingly less often.
- **Cards as sticky notes:** Enrico chose them from three drafts, the others were personnel files and staff badges (2026-12-30). The colour no longer depends on the position: weapons are yellow, gear is mint. Every small bonus has its own colour by effect, orange for damage, light blue for speed, pink for health and light green for the sandwich (Enrico, from three sets). The four later ones got violet for recharging, green for critical hits, white for healing and red for bosses (chosen by Claude). A new small bonus needs a colour in `src/style.css`. Five boxes show the level, the red tick is what the card adds. New things have a stamp, promotions a golden frame and a rosette.
- **Hints about promotions:** Enrico missed them on most gear (2026-12-27). Until the weapon is promoted, every card of a weapon or piece of gear names its counterpart, highlighted if you carry it, otherwise paler. Whatever is still locked appears as "???", except in the daily shift, where everything is available. Cards and explanations share `promotionHint` in `src/ui/equipment.ts`.
- **Effect of gear:** given as a number per level in `PASS` under `gives`. The game and the display calculate with the same values.

## Graphical effects
Enrico wanted more "cool" effects that can be turned off in the settings (2026-12-26).

- **Levels:** "Full" is the default. "Low" leaves out light, glow, shockwave and slow motion and applies by itself if the device asks for reduced motion. "Off" looks as before.
- **Only for the eye:** No effect changes rules, values or the randomness of the daily shift. The slow motion when a boss appears only shortens the time steps in the game loop (`src/main.ts`). The clock, result and bot are not affected.
- **No flashing:** Nothing flickers quickly or brightly over large areas. The lamps swing out slowly when a boss appears, but only with screen shake.
- **Breaking apart:** Things break into pieces of their own drawing, people and animals never do. They lose paper, drops or crumbs. New enemies need an entry in `src/data/debris.ts`.
- **Muzzle flashes:** Stapler and foam blaster only, including their super weapons, from "Low" on. Small, without an outline and gone after 0.1 seconds, so that nobody takes them for a projectile. The next shot replaces the flash, so a burst glows instead of flickering.
- **Promotion of a weapon** (commissioned by Enrico on 2026-12-27, details chosen by Claude): the weapon turns over like a coin, comes back as the super weapon on a golden seal, is stamped and flies into the player. It takes 1.9 seconds of play and works for every weapon through its icons in `WEAP` and `EI`, a new weapon needs nothing extra. It appears above the player, or to the right if the message would cover it. Shots are drawn on top of it. "Low" leaves out the slow motion and the rays, "off" leaves only the message. With reduced motion the seal does not turn.
- **Avoiding confusion:** The shockwave is pale and wide, so that nobody takes it for an attack.
- **Light map:** A small, blurred light map tints the finished picture, lamps, screens and lasers brighten it. With "Low" and "Off" there is only a simple tint, bluish in the morning and dusk in the evening.
- **Daylight:** The light follows the clock (Enrico, 2026-12-27), values in `src/graphics/daylight.ts`. The morning is cool with long patches of sun from the windows, at noon they are short and pale, from 15:00 on they fall the other way in orange, and at 18:00 it is dusk. The patches are fixed in the room, only their slant, length and colour move. Suggestions by Claude: the server room, archive and car park have no windows, so no sun gets in there. Their ceiling light only starts a little cooler and is turned down in the evening. The boss marathon uses the same times, counted from its start.
- **Performance:** Without a graphics card, a frame with 220 enemies takes 26.9 (off), 26.8 (low) and 31.3 milliseconds (full) in the office in the morning, and 27.8, 27.7 and 37.7 in the evening. In the server room it is 36.4 and 41.7 at full.
- **Performance of the daylight:** Measured the same way on another computer (2026-12-27), a frame with 220 enemies at full effects takes around 20 instead of 12 milliseconds in the office at 9:00, 19 instead of 12 at 12:30 and 19 instead of 16 at 15:30. The light map is now needed all day, not only in the evening.

## WebGL
No other graphics engine: all drawings stay Canvas 2D. With "Effects: full", `src/graphics/post.ts` additionally sends the finished picture through the graphics card (2026-12-26).

- **What is added:** bloom on bright spots near light sources, distortion by shockwaves, heat haze during the fire alarm, picture glitches around the hacker, a bit of contrast and darker corners.
- **No switch of its own:** After the trial Enrico did not want one (2026-12-26), it is a fixed part of "Effects: full".
- **Fallback:** Without WebGL, without a real graphics card for it or after an error, the Canvas 2D picture remains, it lies finished underneath.
- **Readability:** Figures and projectiles must not wash out, so less glow is added in bright spots. With reduced motion there are no distortions.
- **Performance:** not measured on real devices yet, the cloud environment has no graphics card.

## Settings
- **Access:** from the start screen and from the pause menu. Back leads to where you came from, the run stays paused.
- **Two columns from 760 pixels on** (Enrico wanted better use of the space on desktops, 2026-12-30): sound, language and screen shake are on the left, everything else on the right, so both columns are about as tall. Narrower screens show one column, left before right.
- **Its own storage key** `cubicle-survivors-settings`, separate from the save: volume and resolution fit the device. If Steam syncs saves later, they stay per device.
- **Resolution as a percentage** of the window (100, 75, 50) instead of fixed values such as 1920 × 1080. This way it is right in every window and on a phone, and the picture is never distorted. Menus and displays stay sharp. At 100% the limit of two picture elements per pixel still applies.
- **Volume:** music and sound effects separately in steps of ten, 100% is the previous volume. The music plays in the settings, so that you can hear the difference.
- **Music in the background** (Enrico, 2027-01-01, details chosen by Claude): off by default. Then all sound stops as soon as another tab, window or app is in front or the phone is locked, and goes on from the same spot afterwards. Switched on, the music keeps playing. A run still pauses when the page is hidden, and a pause stays silent.
- **Screen shake:** off without an explicit choice if the device asks for reduced motion.
- **Camera, far, medium or close** (close confirmed by Enrico on 2026-12-26, the size as a choice on 2026-12-27): far is the default and shows the most. Close enlarges the picture by 30 %, so details are easier to see, but enemies come into view later. Medium is halfway, on a phone that is the size it had before 2026-12-27.
- **Phones show more:** Enrico saw too little to the left and right in portrait (2026-12-27). Below 500 pixels in one direction, the standard view shows 320 units towards the narrow sides, about as much as on a desktop, instead of around 280. Figures are about 12 % smaller for it. Values in `PHONE` in `src/canvas.ts`. On a 390 × 844 screen the bot won 52 of 100 days in the office, 51 before. Laptops and desktops are unchanged.
- **The camera changes no rule:** where enemies appear, where chairs bounce and how far thieves run always follows the far view (`field()` in `src/canvas.ts`), only drawing uses `vis()`. No camera shows more than that, so nothing pops up inside the picture, and the setting is allowed in the daily shift. The bot does not look at the picture, so it cannot measure how much harder close is for people. In exchange, chairs bounce slightly outside the close picture.
- **Less zoom in small windows:** at least 235 units stay visible in every direction, because copiers, consultants and phones stop up to 230 away.
- **On-screen D-pad** (Enrico, 2027-01-01, details chosen by Claude): an alternative to dragging, off by default and only offered on devices with touch. It sits at the bottom left, opposite the buttons for the dodge roll and the ability, and steers in eight directions at full speed, like the arrow keys. The finger may slide from one direction to the next and past its edge, in the middle the player stands still. Dragging still works next to it, but a second finger does not interrupt whoever walks with the D-pad. The portrait of a boss and, where space is short, its door sign make room. Checked from 320 × 568 to 1024 × 768 pixels, only in a simulated phone.
- **Full screen is not stored,** because browsers only allow it after a click, tap or key press. A button on the controller does not necessarily count, in which case a hint appears. Where the browser does not support full screen, the row is missing.

## Music
- **Five tracks per floor:** calm and jazzy in the open-plan office, electronic in the server room, dances such as polka, waltz and mambo in the canteen, busy and a bit clattery in the mail room, slow and dusty in the archive, laid-back with a drive in the car park. Enrico likes the first track in the open-plan office, it stays the same note for note, `tests/check.ts` checks that.
- **Switching:** The tracks are reshuffled in every run (Enrico's wish). Each runs for around a minute and a half until the end of its melody, all five get their turn on one workday. The order is random in the daily shift too, because music changes nothing about the game.
- **Start screen** (Enrico, 2027-01-01): the tracks of the selected floor also play on the start screen and in all menus behind it, without starting over in between. Another floor brings its own track. Most browsers block sound until the first click, tap or key press, so the music starts with that, wherever it happens. It waits for the logo of Soft Cap Games.
- **Notes instead of audio files:** The tracks are written as notes in `src/data/music.ts` and are generated while playing. This keeps the download small, and every track can run faster during a boss.
- **Volume:** measured and matched, the tracks are at most about 1 LU apart. It has not been tuned by ear yet.

## Finer graphics
First in the open-plan office, after the comparison also in the server room and canteen (2026-12-26).

- **Light from the top left:** `lit()` in `src/graphics/primitives.ts` gives every outlined shape a light and a dark edge. All drawings in `art.ts` get it, since 2026-12-27 also weapons, gear and projectiles (Enrico). `trace()` draws fine lines.
- **Small items on the floor:** `src/graphics/decor.ts`, pale and without an outline, so that nobody takes them for enemies, experience or danger. No paper clips, those are experience, no cables in the server room, those are live, and nothing in the canteen that looks like soup or peas. They are not an obstacle and do not change the map. Stains and the areas under the furniture are left out on bought floor coverings.
- **Desks:** three variants with the same size and in the same places as before, so the difficulty stays the same.
- **Performance:** Without a graphics card, a frame with 220 enemies took around 23.5 milliseconds before and 25.6 after, in the canteen 26.1 and 27.5.

Enrico asked for more detail once again, if need be only on the desktop (2026-12-27). The details are chosen by Claude:
- **Rounder shapes:** `shape()` in `primitives.ts` also lays a gradient over every lit shape, `overall()` in `sprites.ts` one over the whole figure. Both are part of the stored sprite and cost nothing per frame. New drawings in `art.ts` get it by themselves.
- **Cast shadows:** `putShadow()` in `sprites.ts` lays the blurred silhouette of figures and furniture on the floor, to the bottom right like the light. They are all drawn before the figures, so none falls on a neighbour. Flying enemies, cars and everything else keep the soft spot under them. With "Effects: off" there are no cast shadows.
- **Floors:** `ground.ts` draws them when they are first needed, twice as fine from 1.25 pixels per unit on (`fineness()`), so practically only on the desktop. The bought ones in `floors.ts` work the same way, what both share is in `texture.ts` (2026-12-27). Cracks and patches stay pale, so that nobody takes them for cables or danger.
- **Weapons and projectiles:** Projectiles keep their colours, outlines and size and only get details that can still be seen that small, so that enemy shots stay easy to spot. Projectiles and thrown chairs have a small spot on the floor, drawn below all figures.
- **Puddles:** `src/graphics/puddles.ts`. The edge stays a plain ellipse, because the rules use exactly that. The puddles of the coffee machine keep their warning colours.
- **Performance:** Without a graphics card, 220 enemies, measured twice before and after: on the desktop (2880 × 1620) 212 and 173 before, 236 and 194 milliseconds after in the office, 252 and 220 before, 233 and 192 after in the canteen. In phone size 51 and 60 before, 47 and 44 after in the office, 55 and 68 before, 65 and 47 after in the canteen. The runs differ too much to tell more than that there is no big difference. Not measured on real devices.

## Portraits
Requested by Enrico on 2026-12-26, details chosen by Claude.
- **Where:** the HR office shows a large portrait of each character instead of the small figure, and each boss gets one when it appears. In the game itself the figures stay as simple as they are, more detail would only be clutter there.
- **Outfits:** the head has the same measurements as the small figure, so every outfit fits. `OUTFIT_DETAILS` in `portraits.ts` only adds finer lines, a new outfit also works without an entry.
- **Stress:** the highest stress level won with a character shows in its portrait (Enrico, 2026-12-30, picked all three ideas). The face changes at level 5 (`STRESSED`) and at the highest one, everywhere the player sees their own character. On the cards in the HR office and for the chosen character on the start screen (Enrico, 2026-12-30), the background gets worse every two levels, from sticky notes to flames (`stress-scene.ts`), and a stamp shows the level in bronze, silver from 5 on and gold at the highest one. On the start screen the stamp is smaller, so that it stays clear of the face on phones. A new character needs `mouth` and `stressed` in its portrait, otherwise its mouth stays the same.
- **Boss entrance:** about three seconds in a lower corner, on the desktop on the side the boss does not come from. On touch screens always on the left, because the button for the dodge roll is on the right. It does not block the clock or the controls and disappears early if the boss, or an enemy or shot close to the player, is behind it. With "Effects: off" there is no portrait.
- **New characters and bosses:** a new character needs a portrait, `tests/check.ts` checks this. A new boss without one shows its figure from the game until it gets an entry in `boss-portraits.ts`.

## Movement of the figures
Commissioned by Enrico on 2026-12-26. Only for the eye: rules, bot and daily shift are unchanged.

- **Twelve frames per walking cycle** instead of two (`STEPS` in `src/graphics/motion.ts`). The feet move against each other, and the one moving forward is lifted.
- **No extra work for new figures:** anything built from `person()`, `legs()` and `eye()` walks, swings and blinks by itself. In `person()`, `back` is a bag, `tail` is hair hanging behind the head, and `stiff` keeps beards and masks in place. Figures with their own legs use `stride()`.
- **Blinking:** about every four seconds, at a different moment for each enemy. During a power cut the glowing eyes blink too. Closed eyes use only half the frames.
- **Reduced motion:** more frames when walking, but no blinking and no swinging hair or bags.
- **Memory:** frames are drawn when first needed, only as sharp as the screen shows, and discarded at the start of the next run. The white shape after a hit is stored small. With ten kinds of enemies, a boss and an outfit, all pictures together take 29 MB instead of 25 on a phone and a normal screen, and 61 instead of 25 on a sharp large screen.
- **Speed:** A picture with 220 enemies takes as long as before, 28.9 milliseconds on the desktop and 24.6 instead of 25.2 in phone size (without a graphics card).

## Outfits and floor coverings
- **Only for looks:** no influence on values or difficulty. That is why they also apply in the daily shift.
- **Prices:** the eight outfits for sale cost €3,700 in total, the five floor coverings €2,600. A win on the normal day brings around €680, the crown for €1,500 is the goal for later.
- **Outfits** fit every character, one at a time. Hats replace the character's own headgear.
- **Floor coverings** are bought once and laid per floor.
- **Dangers stay visible:** Floor coverings are about as light as the built-in ones, patterns are pale and without shapes that resemble puddles or cables. The red carpet is closer to wine red, because many warnings on the floor are bright red.

### Looks from achievements
Some achievements that only brought money now also unlock something for the looks (Enrico, 2026-12-27). Which one brings what was suggested by Claude, drawings and names too.

| Achievement | Brings | Money before | Money now |
|---|---|---|---|
| Lights back on | Moth wings | €200 | €100 |
| Forklift licence | Hard hat | €175 | €100 |
| Untangled | Cable scarf | €125 | €75 |
| Hole in one | Golf cap | €250 | €125 |
| Free parking | Parking attendant's cap | €275 | €150 |
| In the black | Confetti floor | €500 | €250 |
| Clean plate | Canteen tiles | €300 | €150 |
| Drive home safely | Asphalt | €500 | €250 |
| Clean sweep | Red carpet | €500 | €250 |
| Company outing | Office cat | €1,000 | €500 |
| Green thumb | Potted plant on legs | €200 | €100 |
| Standing your ground | Office stool | €150 | €75 |
| Time in lieu | Executive chair | €200 | €100 |
| Target reached | Shopping cart | €250 | €125 |
| Tinkerer | Swivel chair with flames | €300 | €150 |
| Masterpiece | Golden weapon | €500 | €250 |
| Office armoury | Golden weapon and shots | €1,000 | €500 |

- **Only earned:** they are not for sale. The HR office shows them from the beginning, with the achievement they come with.
- **Money cut, not gone:** about half, €3,175 less in total. Small achievements from the first runs stay as they are, because the money is needed for the shop at the beginning.
- **Also for earlier achievements:** nothing about owning them is saved, whoever has the achievement has the item (`by` in `src/data/looks.ts`).
- **Companions:** walk exactly where the player walked and sit down when the player stands still. Enemies, weapons and rules ignore them. One at a time, also in the daily shift.
- **Seats for the dodge roll:** all of them are orange and upright like the first one, so that nobody takes them for the blue chairs of the weapon.
- **Gold:** only on the starting weapon at tier 3, so never in the daily shift. It covers the colour of a workshop variant. It is put on right away when earned and can be taken off in the HR office, everything else has to be chosen there.
- **Weapon and shots:** "Golden weapon" gilds the picture and whatever is thrown or placed as a whole, such as mugs, chairs and ducks. Of weapons that only shoot, the character holds a small golden one. "Golden weapon and shots" adds staples, beams, puddles, paint and so on, and stars on what was already golden. The wet floor of the floor polisher stays blue, because large golden areas would hide dangers.

### Mementos and titles
Twenty more achievements that only brought money now bring something of their own (Enrico, 2026-12-27). Which item belongs to which achievement, the names, drawings and amounts are suggestions by Claude.

| Achievement | Memento | Money before | Money now |
|---|---|---|---|
| Paper jam cleared | Crumpled page | €100 | €100 |
| Descaled | Coffee pot | €100 | €100 |
| Exceeds expectations | Framed top marks | €125 | €125 |
| Pulled the plug | Power plug | €125 | €75 |
| Deposit returned | Drinks can | €150 | €75 |
| Pipe cleared | Pneumatic tube capsule | €175 | €100 |
| Shelved | Rolling shelf handwheel | €200 | €100 |
| Consent withdrawn | Padlock | €225 | €125 |
| Taped back together | Jar of shreds | €225 | €125 |
| Contract terminated | Little flip chart | €225 | €125 |
| Exact change | Stack of coins | €250 | €125 |
| Off the hook | Tow hook | €250 | €125 |

| Achievement | Title | Money before | Money now |
|---|---|---|---|
| Clean bill of health | In perfect health | €200 | €100 |
| Smoke-free break | Fireproof | €120 | €120 |
| Team spirit | Team player | €600 | €300 |
| By the skin of your teeth | Running on fumes | €200 | €100 |
| Under your own steam | Self-made | €250 | €125 |
| Minimalist | Minimalist | €500 | €250 |
| Works well under pressure | Works well under pressure | €400 | €200 |
| Regular | Regular | €200 | €100 |

"Jack of all trades" came later and brings the title "Can do it all", see [achievements for high values](#achievements-for-high-values).

- **Shelf:** on large screens it stands on the desk above "Clock in", on phones it is at the bottom of the clipboard, so that nothing else moves down. It only appears with the first memento. Every memento has its own place, so the gaps show what is still missing. A tap leads to the achievements.
- **Titles** are chosen in the HR office under Looks, one at a time. They stand below the name on the staff badge, on the start screen and in the closing credits. The small badge on phones has no room for a name or a title.
- **Money:** €2,025 less in total. The bosses of the open-plan office and "Smoke-free break" keep theirs, because the money is needed at the beginning.
- **Every boss leaves something:** a weapon, a look or a memento. `tests/check.ts` demands that of new bosses too. A new memento needs an entry in `MEMENTOS` in `src/data/looks.ts` and a drawing in `src/graphics/mementos.ts`.

## Performance target
Before the workday you stake €100, €250 or €500 on a target. If you hit it and survive the day, you get double back. This way money stays useful once everything is bought.

- **Applies for one day:** After that you choose again, so that nobody keeps staking money by accident.
- **Quitting and reloading:** The stake is deducted and saved when clocking in. Anyone who quits or closes the page loses it, otherwise every bad run could be rescued.
- **Overtime:** It is settled on defeating the final boss. After that, nothing can go wrong any more.
- **Daily shift:** without a performance target, because it is the same for everyone. One that is already selected stays for the next normal day.
- **No target "without healing":** You pick up sandwiches by accident while walking, that would be annoying instead of hard.

This is how often the smart bot managed the target and the day, measured with the office clerk on the normal day in the open-plan office with all weapons, on version 0.1.156 with all 22 upgrades (2026-12-27). The aim is 50 to 70% with all upgrades. New upgrades shift the right column upwards, in that case check the limits in `src/data/goals.ts`. From 50% the stake pays off on average:

| Target | Without upgrades | All upgrades |
|---|---|---|
| At most 2 weapons, choose gear at most 4 times | 1 of 40 | 46 of 80 (58%) |
| Choose gear at most once | 0 of 40 | 33 of 49 (67%) |
| Never below 75% health | 0 of 40 | 37 of 54 (69%) |
| Final boss before 17:30 | 8 of 40 | 36 of 54 (67%) |
| Promote 4 weapons | 15 of 40 | 38 of 54 (70%) |

- **Without upgrades** all but the last two are practically out of reach. They are meant for saves that have bought most of the shop.
- **Before:** at most 2 weapons with any gear and one piece of gear at any level succeeded in 93 and 82% of the runs (version 0.1.151), 70% health and 17:45 in 76 and 85%.
- **Health, time and promotions** come from the same runs without a target, because the bot plays no differently for them.
- **Gear counts by level:** one piece at any level was too easy (82%), none at all too hard (3%). "Choose at most once" lies between them and works for the other characters too (about 64%, three runs each).
- **Rejected for "Travel light":** a single weapon (clerk 56%, most other characters never), two weapons with only one promoted (82%) or none (16%), two weapons with two different pieces of gear at any level (85%), and choosing gear two or three times (45% each). Four times gives 11 of 18 with the other characters, one run each.
- **Casual Friday:** "Travel light" stays at one weapon with any gear there, it was at 16 of 40 already.

Measure again with `node tests/simulation.ts --goal weapons --upgrades all`.

## Controller
- **Mapping:** left stick or D-pad to move and select, A confirms, B goes back, Start pauses, LB and RB switch tabs in the HR office, the right stick scrolls, Back toggles the sound. Names as on Xbox, on other controllers the position of the buttons counts.
- **Selection by position:** The next button in the pressed direction is determined from its position on the screen. New screens and buttons therefore work without a list of their own. Long sections without usable buttons are scrolled through.
- **A while playing:** triggers the dodge roll, see [dodge roll](#dodge-roll).
- **No slipping when levelling up:** Anyone still walking only moves the selection after the stick has been released once.
- **Connection lost:** The game pauses.
- **Only controllers with the standard mapping,** because on others the buttons are in unknown places.

## Old saves
Until the next minor version the game makes no allowance for older saves (Enrico, 2026-12-26). Removed: importing `feierabend-*` saves, converting earlier save versions, achievements granted retroactively, weapons kept from earlier unlock tasks, and all start dates in the daily shift.

## Language
Until a language is chosen in the game, it starts in the first preferred language of the browser that has a translation, otherwise in English (Enrico, 2026-12-26). Regions do not matter, `de-AT` is German. The daily shift is the same in all languages.

**Spanish and French** (commissioned by Enrico on 2026-12-26, the details are suggestions by Claude):
- **Wording:** Informal like in German, only strangers such as the parking attendant are formal. Jokes are rewritten where a literal translation would not work. The Spanish is from Spain.
- **The boss and the bosses:** Spanish has the same word for both, so the one at 17:00 is "el Jefazo" and the others are "jefes". In French he is "le Patron" and the others are "boss".
- **Choosing:** The title shows only the current language and opens a list with full names, because more than two buttons do not fit next to the heading. The settings show all of them side by side. Both are built from `LANGUAGES` in `src/i18n.ts`, so a new language only needs its file and one entry there.
- **"What's new?"** stays in English for them. A further changelog would have to be written with every pull request.
- **Typography:** The spaces before % and €, and in French also before : ; ! ? and inside « », are non-breaking, so no sign starts a line alone. `tests/check.ts` reports normal ones.

**English in the repository:** Markdown files, commit messages, pull requests and comments in the code are in English (Enrico, 2026-12-26). `CHANGELOG.de.md` stays German, because the game shows it.

## Changelog in the game
"What's new?" on the start screen shows all versions in which something changed for players. The English texts come unchanged from `CHANGELOG.md`, the German ones from `CHANGELOG.de.md`. This way there is no third version to maintain, and `tests/check.ts` notices a forgotten translation.

- **Title and time** (Enrico, 2026-12-27): every version has both, in the heading of the changelogs. Older times are those of the merges. Dates follow UTC in the files and the player's time zone in the game.
- **Display** (Enrico, 2026-12-27): added, changed, fixed and removed have a colour and an icon each. Only the newest version is open, there are ten per page, grouped by day.
- **Unread versions** (Enrico, 2026-12-27): the button on the start screen counts them, the list highlights them until it is closed. The newest version seen is kept in the settings of the device. On the first visit nothing counts as unread.
- **Pictures** (Enrico, 2026-12-27): big new things show characters, bosses, floors or drawings from the game. They are named in `CHANGELOG.md`, so that they move along when an entry gets a new number.
- **No filter by kind:** suggested, not wanted (Enrico, 2026-12-27).

## Installable app
- The page comes from the network first, so that new versions arrive immediately. The stored copy only steps in without a network or if it takes longer than four seconds.
- **Notice about a new version:** An open game checks every five minutes and on every return. If there is a new version, "New version available" appears at the top with the button "Reload". It no longer reloads by itself.
- The notice is missing during a run and in the pause menu, because reloading would cost the run and the stake of the performance target. It appears as soon as the run is over.
- The fonts are in the build instead of on Google Fonts, so that they are there without a network too.
- **Licenses** (Enrico, 2026-12-28): the build contains the license text and copyright notices of the fonts in `licenses/fonts.txt`, taken from the font packages, because the Open Font License requires it. The game itself has no open source license, the README says "All rights reserved".

## Intro of Soft Cap Games
- The animated logo runs before the start screen (Enrico, 2026-12-29), once per session and tab, so not again after reloading for a new version. Any input skips it.
- `public/softcap-splash.js` is an unchanged copy from [soft-cap-brand](https://github.com/enr-beck/soft-cap-brand). Changes are made there first and then copied.
- Nothing in the game has to wait for it: no dialog opens by itself, sound only starts with the first run, a run never continues after loading, and the notice about a new version lies below the logo. Only the controller is polled, so `src/main.ts` leaves it alone until the logo is gone. Anything new that starts by itself has to wait for `softCapSplash.done`.
- It stays away in controlled browsers, so that tests and screenshots reach the game directly. `tests/browser/splash.spec.ts` pretends to be a normal browser.

## Tests and publishing
- Publishing only happens if all checks have passed, and it publishes exactly the build that was checked.
- A few browser tests with Playwright check what `tests/check.ts` cannot see with its stand-ins: startup, controls, storage, space for texts and the installed app.
- **Readable texts:** at least 12 pixels and a contrast of 4.5 to 1 (WCAG AA), 3 to 1 for large type and disabled buttons. The tests do not see text drawn onto the canvas.
- **No screenshot comparisons:** They fail on every small graphics change.
- **No full workdays in the browser:** The bot plays those much faster in Node.
- **No CI for Markdown only:** Pushes that only change Markdown files skip CI (Enrico, 2026-12-26). `CHANGELOG.md` and `CHANGELOG.de.md` are the exception, because they are part of the build and `tests/check.ts` compares them. If CI ever becomes a required check for `main`, this has to change: skipped workflows leave such pull requests waiting forever.
- **CI run time:** Game rules, browser tests and the pictures for the website run in jobs of their own at the same time, publishing only happens after all of them. The small job `package` then puts the pictures next to the build that the browser tests have checked.
- **Three browser tests at the same time** (2026-12-30): In phone size, all tests take 101 s on GitHub's machines instead of 120 s with two, in desktop size 144 instead of 157 s on a slower one, each measured twice on the same machine. Four save another 5 s at most, but leave no processor for anything else, and tests that depend on time could start to fail. In December 2026, with far fewer tests, more than two had brought nothing. The nightly run keeps Playwright's default, because WebKit is slow enough as it is.
- **Desktop and phone size in separate jobs** (2026-12-26): The browser tests had grown from about 50 s to about 160 s, while the game rules took about 40 s. Each size now has a job of its own. A new size in `playwright.config.ts` also has to go into the matrix in `ci.yml`.
- **"All screens are readable" draws the game as small as possible:** It made up about 60% of the test time, mostly for drawing without a graphics card, and only looks at texts. So the effects are off, and after the settings screen, which shows the size of the picture, a stand-in for `devicePixelRatio` makes the picture tiny. It also waits nowhere where `window.test` already lifts the lock against hasty taps. Locally that took 18 instead of 29 s per language (2026-12-30).
- Every push is tested with Chromium only, Firefox and WebKit follow at night. Playwright is pinned to version 1.63.0, because it matches the browser installed in Claude's working environment.
- **Reminder of the website texts** (Enrico, 2026-12-30): No test can tell whether `scripts/website-texts.ts` is still right, so `scripts/check-website-texts.ts` only makes sure that someone has thought of it. Entries marked "(for development)" do not count, because players don't notice them (suggestion by Claude). Without the line in the description, 22 of the last 45 merged pull requests would have been red. The workflow has no path filter, so it could become a required check for `main`.

### Nightly run
Enrico wanted daily test runs that find mistakes early (2026-12-27). `.github/workflows/nightly.yml` starts at 5:17 German time and does what takes too long for every push. The details are suggestions by Claude.

- **Only at night** (Enrico, 2026-12-30): it does not run for branches and pull requests. Before, one that changed the nightly run itself tried it out, which kept the machines busy for up to an hour. Whoever changes it can start it by hand under Actions.
- **Bot plays everything** (`tests/endurance.ts`): every character on every floor at every stress level, and the marathon. Everything else is drawn at random. It reports crashes, invalid numbers and texts, and runs that never end. Every run has a process of its own and depends only on the seed, so the command in the report repeats it exactly on the same version.
- **First finds:** With more than 300 clips on the floor, new experience could end up in a sandwich, a magnet or a parcel and was lost. The dishwasher counted with an invalid number until its first steam, which had no effect.
- **Difficulty** (`tests/difficulty.ts`): 640 runs per floor without stress and at stress 5, 8 and 10 against the targets in `tests/targets.ts`. A floor stands out from 3 standard errors on. That finds the 15% on the executive floor instead of 20%, and chance alone is reported about every thirteenth night. It is only a report and never turns the run red.
- **At most five measurements at the same time** (Enrico, 2026-12-30): GitHub limits the jobs at the same time for the whole account. Two nightly runs from pull requests had made checks in the other repositories wait for minutes. Since then it only runs once a day, but GitHub starts it late: around noon and in the early afternoon from 2026-12-28 to 2026-12-30.
- **Other browsers:** the same browser tests in Firefox, WebKit and WebKit in iPhone size. WebKit is the engine of Safari, but not Safari itself.
- **Virtual sound card for Firefox** (2027-01-02): without an audio device, the clock of Web Audio never starts in Firefox, so the test for the music on the start screen failed every time. Chromium and WebKit passed without one.
- **Published game:** loads completely and starts a run.
- **Failure:** the run turns red and GitHub sends an email to whoever last changed the schedule.

## Points of the daily shift
- **What brings points:** 10 per second until 17:00, 1 per enemy, 10 times the experience of every boss, 2,000 for a win and up to 2,400 more for a fast one.
- **Enemies only count until 17:00** (Enrico, 2026-12-27). Before, it paid to let the last boss live: the bonus for a fast win falls by 10 points per second, but the bot dealt with more than 20 enemies per second at that time.
- **Still possible:** Bosses in overtime count, and after 21:00 the bonus cannot fall any further. Anyone who survives that long gets up to 1,200 points more every two hours.

## Name
The game is called "Feierabend: Cubicle Survivors", the same in all languages. At first it was just "Feierabend", then just "Cubicle Survivors". The second part makes the theme and genre immediately clear in English too, and a web search found no game of the same name. There has been no trademark check.

- **Already taken:** "Clocking Out", "Survive Till Five" and "Office Survivors"
- **Rejected:** "Quitting Time", "Dead by Five", "Staplegeddon" and "Overtime Survivors"
- **Possible subtitle:** "Make It to Five"
