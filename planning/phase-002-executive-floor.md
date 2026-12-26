# Phase 002: Executive floor

**Status:** done. The difficulty is adjusted separately, together with the other floors. Enrico decided on 2026-12-26 that the executive floor is coming and approved this plan on the same day.

The executive floor becomes the fourth floor. You walk over carpet and marble, get whirled around by revolving doors and meet the executive board at 17:00: three opponents who protect each other.

## Key facts
- **Unlocking:** by winning in the canteen. The achievement for this ("Clean plate") already exists, so earlier wins count.
- **Pay:** 75% more than in the open-plan office. So far it has been 25 percentage points more per floor.
- **Achievement:** A win brings €350, in the canteen it is €300.
- **ID in the code:** `executive`

## Surroundings
As on the other floors, everything also affects enemies.

- **Look:** dark red carpet with wide lanes of light marble in between. As furniture, long conference tables made of dark wood, leather armchairs, columns and plants in golden pots.
- **Marble:** freshly polished. The player and enemies are faster on it, but steer normally. That keeps it different from the soup in the canteen.
- **Revolving doors:** They stand on the marble and turn slowly. Anyone who walks into one is carried along for half a turn and pushed out on the other side. Nothing can hurt the player inside, and the dodge roll gets them out early. Enemies are flung out and take some damage. A door does not take the same figure again for 2.5 seconds. Flying enemies and bosses are not affected.

## Executive board (17:00)
The boss in the open-plan office is a loner who charges and throws briefcases. The board never charges, it works together.

- **Protection:** One of the three members always has the floor. That member attacks and takes full damage. Meanwhile the other two are protected by a golden shield that lets only a quarter of the damage through. The floor passes on every 7 seconds. Lines between the three and a speech bubble show whose turn it is.
- **Getting fewer:** Once one is defeated, the other two take turns faster. The last one has no protection left, but attacks more often.
- **Victory:** The day is won once all three are defeated. The bar at the top shows the health of all of them together.
- **Health:** 6,000 each, 18,000 together. Because of the protection, the fight takes longer than with other bosses with the same health. Adjustments are made in full thousands.

| Member | ID | Attack |
|---|---|---|
| Chief executive officer | `ceo` | **Share price:** A zigzag line appears on the floor, after one second the price crashes down along the line |
| Chief financial officer | `cfo` | **Red pencil:** Strikes through three straight lanes one after another, each shown beforehand, and throws coins in a fan |
| Chief human resources officer | `chro` | **Restructuring:** All three swap places after a warning, then dismissal letters fly in a circle |

## Bosses at 12:00 and 15:00
| Who | When | Behaviour |
|---|---|---|
| Paper shredder (`shredder`) | 12:00 instead of the printer, 1,000 health | throws strips of paper, then stands still and sucks: it pulls the player, enemies and experience lying around towards itself. Enemies that get into it fall apart. Afterwards it throws all of the experience back out |
| Supervisory board in a golf cart (`golfcart`) | 15:00 instead of the meeting, 4,000 health | drives wide curves through the room and also runs over enemies. To tee off, it stops and hits golf balls that bounce off the edge of the screen once |

As on the other floors, they count towards the achievements for the printer and the meeting.

## Enemies
Every normal enemy gets a counterpart with the same values and the same behaviour (requirement by Enrico). The consultant, chatty colleague, micromanager and colleague with a cold appear here too.

| In the office | On the executive floor | ID |
|---|---|---|
| Sticky note | Business card | `card` |
| Email | Paper plane made from a share certificate | `share` |
| Binder | Safe | `safe` |
| Phone | Conference spider, the phone for the meeting table, here with legs | `spider` |
| Calendar | Org chart, falls apart into boxes | `orgchart`, `orgbox` |
| Spreadsheet | Presentation, shoots bullet points | `slides` |
| Paper clip thief | Piggy bank | `piggybank` |
| Copier | Signature machine | `autopen` |

## Difficulty
- **New target:** On 2026-12-26 Enrico agreed to new targets for the bot without purchases: open-plan office 50%, server room 40%, canteen 30%, executive floor 20 to 25%, mostly through damage and number of enemies. All four floors are adjusted together afterwards. The values below still refer to the first target.
- **First target:** The smart bot most recently won 83 of 160 runs in the canteen (52%). On the executive floor it should win 5 to 10 percentage points less often without purchases, so 42 to 47%. Measured again before step 1, it won 90 of 160 in the canteen (56%).
- **After step 1:** 73 of 160 runs won (46%). The first version was too hard with 24 of 80. In the revolving doors, which it does not see, the bot was surrounded by enemies, so nothing can hurt the player there any more. Of 91 runs that reached 17:00, it won 73, so the board is noticeably harder than the head cook.
- **After step 2:** 86 of 160 runs won (54%), 109 runs reached 17:00 instead of 91. The new bosses clear away enemies, while the meeting called in more.
- **After step 3:** 100 of 160 runs won (62%). The enemies have the same values as before, so the difference to step 2 is chance. Together, both measurements give 186 of 320 (58%). With enemies that take 1.3 and 1.4 instead of 1.18 times as much, it was 42 and 36 of 80.
- **All upgrades, end of quarter:** After step 1 the bot won 51 of 60 runs (85%).
- **Highest stress level:** After step 3, with all upgrades at the end of quarter and stress 5, the bot won 14 of 40 runs. With the printer and the meeting it was 13 of 40, on the other floors 19 to 20.
- **Fully upgraded saves:** With all upgrades, the bot won 56 of 60 runs at the end of quarter in the server room. This is measured here too. The target without purchases takes priority. If it stays too easy with all upgrades, Enrico decides whether there will be something separate for that.
- **Bot:** It has to see the lanes and the price line on the floor, otherwise the comparison with the canteen is skewed. For now it does not see revolving doors and suction.
- **Cross-check:** Where shared code changes, the other floors are measured again.

## Daily shift
The open-plan office comes up on about 40% of the days, the three others on 20% each. It is playable there even if it is otherwise still locked.

## Pull requests
Every state of `main` goes live immediately. So the executive floor can only be selected once a whole day in it is playable.

1. **Executive floor playable (done):** surroundings, executive board, selection in the HR office, title picture, five music tracks, texts in both languages and the achievement. For now, printer and meeting come at 12:00 and 15:00, along with the enemies from the office. First measurement.
2. **Its own bosses (done):** paper shredder and golf cart, then the second measurement.
3. **Its own enemies (done):** the eight counterparts from the table.
4. **Completion (done):** inclusion in the daily shift, together with step 3. Measurements are in [decisions.md](decisions.md).

## Checks
- **`tests/check.js`:**
  - unlocking, also with an earlier win in the canteen
  - distribution in the daily shift
  - marble and revolving doors with the player and enemies
  - protection in the board: handover, a quarter of the damage, no protection for the last member
  - victory only after all three, even if two fall at the same time
  - the paper shredder gives back all of the experience it sucked in
  - a whole day with the bot
- **`tests/simulation.js`:** add `--place executive`.
- **Browser:** floor selection with four entries in desktop and phone size.
