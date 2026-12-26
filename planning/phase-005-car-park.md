# Phase 005: Underground car park

**Status:** confirmed by Enrico on 2026-12-26. Done, all four steps. Names, values and attacks below are suggestions by Claude.

The underground car park becomes the seventh and last floor, after the executive floor. The board is defeated, now it is only a matter of getting to the car and going home. Whoever wins here sees the closing credits.

## Key facts
- **Unlocking:** by winning on the executive floor. Its achievement already exists, so earlier wins count and no floor closes this time.
- **Pay:** 150% more than in the open-plan office, on the executive floor it is 125%.
- **Achievement:** "Drive home safely" (`carpark`), €500. On the executive floor it is €450.
- **ID in the code:** `carpark`

## Surroundings
- **Look:** grey concrete with painted parking bays, numbered columns, pipes and neon tubes under the ceiling, oil stains, arrows on the ground, a green exit sign.
- **Furniture:** parked cars and columns. As everywhere, they stop the player, the dodge roll and normal enemies, but not flying enemies, bosses and shots.
- **Lanes:** Every second row of the map (every 920 pixels) has a horizontal lane about 110 pixels wide, always without furniture. The start is between two lanes.
- **Moving cars:** They drive straight along the lanes. Headlights on the ground and a honk announce each one at least 1.2 seconds before it reaches the player. It damages and knocks back the player and normal enemies, so a horde can be lured into the traffic. Flying enemies and bosses are not affected, and the dodge roll gets you through.
- **Barriers:** They stand along the lanes and work like traffic lights. While the arm is down, cars wait in front of it and the stretch behind it is safe. Before it opens, a yellow light flashes for 1.5 seconds. Barriers only stop cars, the player and enemies can walk under them, so nobody gets trapped.
- **Light:** normal brightness, the dark belongs to the archive.

What makes it different: belts push constantly and gently, cars hit rarely and hard, and you can read from the barriers when.

## Bosses
| Who | When | Behaviour |
|---|---|---|
| Pay station (`paystation`) | 12:00 instead of the printer, 1,000 health | spits tickets in a fan. Then "Please pay first": four barrier arms close around the player for three seconds, with one side open, while coins drop onto marked spots inside. The dodge roll gets through the arms |
| Parking attendant (`attendant`) | 15:00 instead of the meeting, 4,000 health | throws wheel clamps that lie on the floor and slow down whoever steps on them. Then "No stopping": for three seconds anyone who stands still for more than 0.7 seconds takes damage. In between, a tow truck drives across the room along a line shown beforehand |
| The boss's company car (`companycar`) | 17:00, 20,000 health | see below |

"No stopping" is announced for one second and only checks whether the player is steering, not whether furniture is in the way. Every boss gets an achievement of its own (Enrico, 2026-12-26): €250 for the pay station and €275 for the parking attendant, the company car has "Drive home safely".

### The boss's company car
The boss from the first floor wants to go home too, and his car is blocking the exit. The fight has two parts with one shared health bar.

**In the car**, down to 6,000 health. Three attacks alternate:
1. **Full throttle:** It races through the room three times in a row, each run shown beforehand by a line. The skid marks stay for three seconds and make the player and enemies slide.
2. **Headlight flasher:** It stops and flashes twice. Each time, two cones of light are shown first and then hurt anyone standing in them. The second time they are turned, so the gaps move.
3. **Motorcade:** Company cars cross the room side by side. Their lanes are shown for 1.2 seconds, one always stays free.

**On foot**, for the last 6,000 health: The engine gives out, the boss gets out and fights as in the open-plan office, with charges and briefcases. That ties the last floor to the first. The wreck stays in place as cover and stops his briefcases.

## Closing credits
- **When:** after every win in the car park, except in the boss marathon, which never gets that far on one floor.
- **Scene:** Your character gets into a small old car, the barrier opens and it drives up the ramp into the sunset. Until now every day ended with "See you tomorrow at nine", this time the phone rings and nobody answers.
- **Credits:** The text scrolls over the drive home: "Starring" with your character, all bosses with their portrait and a line on what became of them, the colleagues, and finally the numbers of your run. About 50 seconds in total, 40 of them for the text: with twenty-two bosses it could not be read any faster.
- **Skipping:** any time with a key, a tap or a button on the controller, after half a second so that nobody skips by accident. The usual result screen follows.
- **Nothing gets lost:** Pay, achievements and unlocks are settled before the credits start. Closing the game during them costs nothing.
- **Watching again:** a button in the HR office with the first win.
- **Overtime** stays possible: You forgot your access card upstairs.
- **Effects "off":** The scene stands still, only the text moves.
- **Music:** a sixth track of its own, besides the five of the floor.
- **Names of real people:** none, unless Enrico wants to be named.

## Enemies
Every normal enemy gets a counterpart with the same values and the same behaviour, as Enrico required for the other floors. The consultant, chatty colleague, micromanager and colleague with a cold appear here too.

| In the office | In the car park | ID |
|---|---|---|
| Sticky note | Parking ticket | `ticket` |
| Email | Exhaust cloud | `exhaust` |
| Binder | Jerrycan | `jerrycan` |
| Phone | Car alarm | `caralarm` |
| Calendar | Stack of tyres, falls apart into single tyres | `tyrestack`, `tyre` |
| Spreadsheet | Satnav, shoots direction arrows | `satnav` |
| Paper clip thief | Marten | `marten` |
| Copier | Charging station | `charger` |

## Difficulty
- **Target:** 18% for the smart bot without purchases, the executive floor stays at 21%. The targets of the other floors stay too.
- **Values:** in the end `dm` 1.66, to start with `dm` 1.52, `count` 1.4 and `foeHp` 1.18, as on the executive floor. Adjustments are made through damage and number of enemies, boss health stays in full thousands.
- **Measuring:** 160 runs after each step, 320 at the end. The standard error is then about 2 percentage points, so the order of the last three floors can only be shown roughly. Also stress 5 with all upgrades at the end of quarter.
- **Bot:** It has to see moving cars, the barrier arms and coins of the pay station, wheel clamps, the tow truck and all attacks of the company car, and it has to keep moving during "No stopping". New attacks must be passed on in `test.s` in `src/main.js`.
- **Cross-check:** Where shared code changes, the other floors are measured again.

## Daily shift
The open-plan office stays at about 40% of the days, the six others get 10% each.

## Boss marathon
The three new bosses join by themselves with step 2, so it has three more. The company car comes last, as the finale. The texts name the number of bosses and have to be adjusted, also with regard to the coffee machine, which is being built at the same time.

## Pull requests
Every state of `main` goes live immediately. So the car park can only be selected once a whole day in it is playable.

1. **Car park playable (done):** lanes, cars, barriers, the company car with portrait, selection in the HR office, title picture, five music tracks, texts in both languages, achievement. For now, the printer and meeting come at 12:00 and 15:00, along with the enemies from the office, and a win ends with the usual result screen. First measurement.
2. **Its own bosses (done):** pay station and parking attendant with portraits, second measurement.
3. **Its own enemies (done):** the eight counterparts from the table, inclusion in the daily shift, picture in the README and the final measurement.
4. **Closing credits (done):** scene, text, music and the button in the HR office.

## Checks
- **`tests/check.js`:**
  - unlocking, also with an earlier win on the executive floor
  - distribution in the daily shift
  - no furniture on the lanes and at the start
  - every car is announced early enough for the slowest character, even while slowed down, to leave the lane
  - cars stop at closed barriers, hit the player and normal enemies, but not flying enemies, bosses or a rolling player
  - the barrier arms of the pay station always leave one side open
  - "No stopping" never hurts anyone who keeps steering
  - the motorcade always leaves one lane free
  - the boss gets out exactly once, and the day is only won after both parts
  - pay and achievements are settled once, before the credits, whether they are skipped or not
  - a whole day with the bot
- **`tests/simulation.js`:** add `--place carpark`.
- **Browser:** floor selection with seven entries and the credits in desktop and phone size, skipping with keyboard, touch and controller.
