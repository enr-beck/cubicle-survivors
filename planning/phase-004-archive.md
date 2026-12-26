# Phase 004: Basement archive

**Status:** done. Enrico commissioned the archive on 2026-12-26 and confirmed this plan on the same day. Names, values and attacks below are suggestions by Claude.

The archive becomes the fifth floor, between the mail room and the executive floor. Narrow aisles run between the shelves, there is little light, and at 17:00 the forgotten archivist is waiting.

## Key facts
- **Unlocking:** by winning in the mail room. Winning in the archive then opens the executive floor.
- **Executive floor closes:** It stays closed until the archive is won once, even for those who could already play it, as with the mail room.
- **Pay:** 100% more than in the open-plan office. The executive floor goes up from 100% to 125% more.
- **Achievement:** "Case closed" (`archive`), €400. The one for the executive floor goes up from €400 to €450.
- **ID in the code:** `archive`

## Surroundings
- **Look:** worn linoleum, grey metal shelves full of files, archive boxes, a card index cabinet, step stools, pipes along the floor.
- **Aisles:** Three rows of shelves per 460 pixels, the server room has two. That leaves aisles about 110 pixels wide instead of 174. Rows are staggered and every shelf (220 pixels long) has a gap of 240 pixels next to it, so there is always a way out up or down.
- **Reading rooms:** Every third row of the map has no shelves, only a few tables. There is room there to dodge and to fight bosses. The start is in one.
- **Low shelves:** They are drawn so low that nobody disappears behind them.
- **As everywhere:** Shelves stop the player, the dodge roll and normal enemies. Flying enemies, bosses and shots pass.

### Light
- **Around the player** it is always bright, about as far as during a power cut. Further away it is dim but not black: enemies remain visible as outlines with glowing eyes.
- **Motion detectors:** Ceiling lamps switch on when the player walks below them and go out six seconds later. The paper clip thief's counterpart, the copier's, the four colleagues and bosses trigger them too, so a lamp in the distance gives away who is coming. Ordinary enemies don't, otherwise everything would be lit all the time.
- **Fair:** Announcements, shots, puddles and clouds are always drawn on top of the darkness. The light never changes a rule, so it cannot cause an invisible hit.
- **Power cut:** The lamps fail and it gets as dark as on the other floors.
- **Independent of the effects setting:** `drawLight` only runs with full effects. The darkness belongs to the floor and therefore has to look the same with "off", so it is drawn separately, like the power cut.

What makes it different: the other floors move the player, the archive takes away space and sight.

## Bosses
| Who | When | Behaviour |
|---|---|---|
| Rolling shelf (`rollshelf`) | 12:00 instead of the printer, 1,000 health | sends two shelf walls towards the player from the left and right. Their paths are shown for 1.2 seconds and each wall has a gap to slip through. In between it throws files in a fan |
| Data protection officer (`privacy`) | 15:00 instead of the meeting, 4,000 health | blacks out strips of the floor, announced by an outline. The black bars stay for three seconds and hurt anyone touching them. Then the deletion deadline: a circle appears near the player, and after two seconds everyone outside it takes damage |
| Forgotten archivist (`archivist`) | 17:00 instead of the boss, 19,000 health | see below |

The deletion deadline turns the usual rule around: here you have to get into the circle. It always lies in the same aisle as the player and close enough for the slowest character while slowed down. As on the other floors, the first two bosses count towards the achievements for the printer and the meeting.

### Forgotten archivist
Has been down here since 1987 and nobody told them about computers. Carries a lantern and a card index. Three attacks alternate:

1. **Overdue:** Index cards fly outwards in a circle, stop, and come back to the archivist after a moment. So the gaps have to be found twice.
2. **Falling shelves:** Three shelves topple one after another onto long strips next to the player, each shown for 1.2 seconds. The files stay on the floor for four seconds and slow down the player and enemies.
3. **Lights out:** The archivist disappears and three lanterns approach through the dark. Only the real one swings. After three seconds the other two burst into cards. The archivist can be hit the whole time, the false lanterns can't, so automatic weapons don't waste shots on them.

Once defeated, the archivist is sent home, with 39 years of overtime.

## Enemies
Every normal enemy gets a counterpart with the same values and the same behaviour, as Enrico required for the other floors. The consultant, chatty colleague, micromanager and colleague with a cold appear here too.

| In the office | In the archive | ID |
|---|---|---|
| Sticky note | Index card | `indexcard`, because `card` is already the business card |
| Email | Bat | `bat` |
| Binder | Archive box | `archivebox` |
| Phone | Microfilm reader | `microfilm` |
| Calendar | Bundle of files, falls apart into loose sheets | `bundle`, `leaf` |
| Spreadsheet | Inventory list, shoots shelf marks | `inventory` |
| Paper clip thief | Archive mouse | `mouse` |
| Copier | Fax machine | `fax` |

## Difficulty
- **Target:** Six floors have to fit between 50% and 20%. For the smart bot without purchases: mail room 27% (so far 25%), archive 24%, executive floor 21% (so far 20 to 25%). The targets for the other floors stay.
- **Values:** `dm` 1.37, `count` 1.32 and `foeHp` 1.18, as in the mail room. After step 1 the bot won 29 of 160 (18%), after step 2 40 of 160 (25%) with the same values, and 39 of 160 (24%) with the status effects. With its own enemies it was 62 of 320 (19%), so 101 of 480 (21%) together. Damage 1.32 hardly changed that (71 of 320). Adjustments are made through damage and number of enemies, boss health stays in full thousands.
- **Measuring:** 160 runs after each step. At the end 320 in the archive and 160 each in the mail room and on the executive floor, instead of the 640 each planned at first. The standard error is 2 to 4 percentage points, so the order of these three can only be shown roughly. Also stress 5 with all upgrades at the end of quarter.
- **Bot:** It has to see the shelf walls, black bars, falling shelves and returning cards, and it has to walk into the circle of the deletion deadline. New attacks must be passed on in `test.s` in `src/main.js`.
- **The bot does not notice the darkness.** For humans the archive is therefore harder than measured. Enrico's impression after step 1 counts more here than the number.
- **Getting stuck:** The bot and enemies only sidestep furniture, they don't look for a path. Too many got stuck at first, so the shelves were shortened from 280 to 220 pixels, and enemies walk all the way past them.
- **Status effects** are being built at the same time and make the game easier. Fetch `main` before the final measurement.

## Daily shift
The open-plan office stays at about 40% of the days, the five others get 12% each.

## Boss marathon
Since step 2 it has eighteen bosses, the three new ones joined by themselves. The bot won 55 of 160 (34%).

## Pull requests
Every state of `main` goes live immediately. So the archive can only be selected once a whole day in it is playable.

1. **Archive playable (done):** shelves, light, forgotten archivist with portrait, selection in the HR office, title picture, five music tracks, texts in both languages, achievement, new pay and order of the floors. For now, the printer and meeting come at 12:00 and 15:00, along with the enemies from the office. First measurement.
2. **Its own bosses (done):** rolling shelf and data protection officer with portraits, second measurement.
3. **Its own enemies and completion (done):** the eight counterparts from the table, inclusion in the daily shift, picture in the README and the final measurement.

## Checks
- **`tests/check.js`:**
  - order of unlocking: mail room, archive, executive floor
  - distribution in the daily shift
  - from every aisle there is a way into the next one, wide enough for the player and the largest normal enemy
  - no shelves in the reading rooms and at the start
  - lamps switch on for the player and the enemies named above, not for ordinary ones, and go out after six seconds
  - every shelf wall has a gap the player fits through
  - the circle of the deletion deadline can always be reached in time, even by the slowest character while slowed down
  - only the real archivist can be hit during "Lights out"
  - a whole day with the bot
- **`tests/simulation.js`:** add `--place archive`.
- **Browser:** floor selection with six entries in desktop and phone size, the darkness with effects "off", "low" and "full".
