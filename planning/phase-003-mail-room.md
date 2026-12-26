# Phase 003: Mail room

**Status:** step 1 is done. Enrico commissioned the mail room on 2026-12-26, wanted a plan first and merged it on the same day. Names, values and attacks below are suggestions by Claude.

The mail room becomes the fourth floor, between the canteen and the executive floor. Conveyor belts carry you and the enemies along, and at 17:00 the parcel sorting machine is waiting.

## Key facts
- **Unlocking:** by winning in the canteen. Winning in the mail room then opens the executive floor.
- **Executive floor closes:** Earlier wins in the canteen open the mail room straight away, but the executive floor stays closed until the mail room is won once, even for those who could already play it. New floors may go wherever they fit, changed unlocks and achievements are no problem (Enrico, 2026-12-26).
- **Pay:** 75% more than in the open-plan office. The executive floor goes up from 75% to 100% more.
- **Achievement:** "Return to sender" (`mailroom`), €350. The one for the executive floor goes up from €350 to €400.
- **ID in the code:** `mailroom`

## Surroundings
As on the other floors, everything also affects enemies.

- **Look:** grey concrete floor with yellow markings, shelves with pigeonholes, franking tables, stacks of parcels and mail trolleys.
- **Conveyor belts:** Wide belts run horizontally through the room, in every second row, alternately to the left and to the right. Moving arrows show the direction. Anyone standing on one is carried along at 70 pixels per second on top of their own steps, so the player can always walk against it. Slow enemies get stuck there, which makes a belt useful as cover.
- **Not affected:** flying enemies, bosses, the player during the dodge roll, and experience on the floor, so that nothing worth collecting is carried away.
- **Parcel chutes:** Some belts have a chute above them. A shadow shows for 1.2 seconds where a parcel will land. It damages the player and enemies and then breaks open. Furniture never stands on belts.

What makes it different: soup takes away your steering and marble makes you faster, belts push in a fixed direction.

## Bosses
| Who | When | Behaviour |
|---|---|---|
| Pneumatic tube (`tube`) | 12:00 instead of the printer, 1,000 health | shoots capsules in a fan, then disappears into the floor. Three openings light up near the player, and after one second it shoots out of one of them and fires capsules in a circle. It is out of reach for at most 1.2 seconds |
| Guard dog (`dog`) | 15:00 instead of the meeting, 4,000 health | leaps at the player three times in a row, each leap shown beforehand by a line. Then it is out of breath for two seconds and takes 50% more damage. In between it barks: a cone that pushes the player back. Once defeated, it gets a bone and trots off |
| Parcel sorting machine (`sorter`) | 17:00 instead of the boss, 19,000 health | see below |

As on the other floors, the first two count towards the achievements for the printer and the meeting.

### Parcel sorting machine
It moves slowly and turns the floor itself into its weapon. Three attacks alternate:

1. **Sorting:** After a warning it rolls out four belts in a cross for five seconds. They pull the player and enemies towards it while parcels roll outwards along them. The spaces between the belts are safe.
2. **Fragile:** Four parcels land one after another where the player is standing. Each stays for two seconds and then bursts into shots in a cross.
3. **Scanner:** A red beam sweeps slowly across a quarter of the room. Its area is shown beforehand, and the dodge roll gets you through.

## Enemies
Every normal enemy gets a counterpart with the same values and the same behaviour, as Enrico required for the other floors. The consultant, chatty colleague, micromanager and colleague with a cold appear here too.

| In the office | In the mail room | ID |
|---|---|---|
| Sticky note | Postage stamp | `stamp` |
| Email | Airmail letter | `airmail` |
| Binder | Parcel | `crate`, because `parcel` is already the internal mail you pick up |
| Phone | Doorbell | `doorbell` |
| Calendar | Mailbag, falls apart into letters | `mailbag`, `letter` |
| Spreadsheet | Customs form, shoots barcodes | `customs` |
| Paper clip thief | Carrier pigeon, on foot | `pigeon` |
| Copier | Franking machine | `franker` |

## Difficulty
- **Target:** The smart bot without purchases should win 25% here and 20% on the executive floor. That fits between the canteen (30%, measured 33%) and the executive floor, which was measured at 21% and therefore stays as it is.
- **Values:** `dm` 1.2, `count` 1.28 and `foeHp` 1.18, between the two neighbours. Adjustments are made through damage and number of enemies, boss health stays in full thousands.
- **Measuring:** 160 runs after each step, 320 at the end, because the targets are only 5 percentage points apart. Also stress 5 with all upgrades at the end of quarter.
- **Bot:** It has to see the landing spots of parcels, the leaps of the dog, the belts of the sorting machine and the scanner beam. It does not see the normal belts and chutes.
- **Cross-check:** Where shared code changes, the other floors are measured again.

## Daily shift
The open-plan office stays at about 40% of the days, the four others get 15% each.

## Boss marathon
It is being built at the same time, with every boss fighting on its own floor. The marathon was merged first. It leaves the mail room out as long as the printer and meeting still stand in there, otherwise both would come twice (`MARATHON_BOSSES`). With step 2 all three new bosses join by themselves, then "twelve" in the texts has to change and the marathon is measured again.

## Pull requests
Every state of `main` goes live immediately. So the mail room can only be selected once a whole day in it is playable.

1. **Mail room playable (done):** belts, chutes, parcel sorting machine with portrait, selection in the HR office, title picture, five music tracks, texts in both languages, achievement, new pay and order of the floors. For now, the printer and meeting come at 12:00 and 15:00, along with the enemies from the office. First measurement.
2. **Its own bosses:** pneumatic tube and guard dog with portraits, then the second measurement.
3. **Its own enemies and completion:** the eight counterparts from the table, inclusion in the daily shift, picture in the README and the final measurement.

## Checks
- **`tests/check.js`:**
  - order of unlocking: canteen, mail room, executive floor
  - distribution in the daily shift
  - belts carry the player and enemies, but not flying enemies, bosses or a rolling player
  - the player can walk against every belt, even as the slowest character
  - no furniture on belts
  - parcels only hit where the shadow was
  - the tube comes back within 1.2 seconds, the dog takes more damage only while out of breath
  - a whole day with the bot
- **`tests/simulation.js`:** add `--place mailroom`.
- **Browser:** floor selection with five entries in desktop and phone size.
