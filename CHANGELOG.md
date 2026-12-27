# Changelog

All notable changes to Feierabend: Cubicle Survivors. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

Every pull request gets the next patch version `0.1.<n+1>`, in the order in which they are merged. Entries marked “for development” change nothing in the game.

## [0.1.132] - 2026-12-27

### Added
- Server room: the cable tangle now takes turns with the server cabinet at 12:00. Its arms lash out across the floor and tie you up, a dodge roll sets you free. ([#130](https://github.com/enr-beck/cubicle-survivors/pull/130))
- Canteen: the vending machine now takes turns with the dishwasher. It sends cans bouncing across the room and topples over on you. ([#130](https://github.com/enr-beck/cubicle-survivors/pull/130))
- Mail room: the forklift now takes turns with the pneumatic tube. It blocks your way with crates and then charges through them. ([#130](https://github.com/enr-beck/cubicle-survivors/pull/130))
- Three achievements: “Untangled”, “Deposit returned” and “Forklift licence” bring €125, €150 and €175. ([#130](https://github.com/enr-beck/cubicle-survivors/pull/130))
- Simulation: `--boss first` or `--boss second` always brings the same one of two bosses that take turns. (for development) ([#130](https://github.com/enr-beck/cubicle-survivors/pull/130))

### Changed
- Boss marathon: with the three new ones, twenty-five bosses are waiting now. ([#130](https://github.com/enr-beck/cubicle-survivors/pull/130))
- Bosses that take turns do so separately on each floor. Whose turn it is starts over once. ([#130](https://github.com/enr-beck/cubicle-survivors/pull/130))

## [0.1.131] - 2026-12-27

### Changed
- Tiers of the starting weapons: the first floor's material is now needed most and the last floor's least. Rubber band, potted plant, rubber duck, sticky notes and mop need other materials for it. ([#132](https://github.com/enr-beck/cubicle-survivors/pull/132))

## [0.1.130] - 2026-12-27

### Added
- Stress levels 6 to 8: elite enemies with a golden rim that drive others on and leave material behind, twice as many waves of enemies, and bosses that send out rings of dismissal letters. From stress 6 on, final bosses leave two golden stamps. ([#128](https://github.com/enr-beck/cubicle-survivors/pull/128))

## [0.1.129] - 2026-12-27

### Added
- Red double arrows at the edge of the picture announce swivel chair racers, queue jumpers and swarms of emails before you can see them. ([#129](https://github.com/enr-beck/cubicle-survivors/pull/129))
- Camera setting with three sizes: Far, Medium and Close. ([#129](https://github.com/enr-beck/cubicle-survivors/pull/129))

### Changed
- On phones you see further to the narrow sides, about as far as on a desktop. The figures are a little smaller for it. The previous size is Medium in the camera setting. ([#129](https://github.com/enr-beck/cubicle-survivors/pull/129))
- The arrow to a boss shows its picture and is no longer covered by the displays. ([#129](https://github.com/enr-beck/cubicle-survivors/pull/129))

### Fixed
- The arrow no longer gives away which lantern is the archivist or where the pneumatic tube comes up. ([#129](https://github.com/enr-beck/cubicle-survivors/pull/129))

## [0.1.128] - 2026-12-27

### Added
- Cleaner: a new character with the Mop, a melee weapon that wipes enemies away in a half circle. Promoted, it becomes the Floor Polisher, which goes all the way round and leaves a wet floor that slows enemies down. You unlock the weapon by defeating the dishwasher. ([#127](https://github.com/enr-beck/cubicle-survivors/pull/127))
- Receptionist: a new character with the Desk Bell, which lures enemies and then bursts. Promoted, it becomes the Reception Gong and strikes three times. She may dismiss one more offer per day. You unlock the weapon by winning in the mail room. ([#127](https://github.com/enr-beck/cubicle-survivors/pull/127))
- Two new pieces of gear: the Wet Floor Sign slows down enemies near you, the Visitor Badge protects you for longer after a hit. ([#127](https://github.com/enr-beck/cubicle-survivors/pull/127))
- Workshop variants for both weapons: Broom and Feather Duster, Cowbell and Bicycle Bell. With tier 3 every fourth swing of the mop goes all the way round, and the bells of every third throw burst once more. ([#127](https://github.com/enr-beck/cubicle-survivors/pull/127))

### Changed
- “Squeaky clean” and “Return to sender” now bring the new weapons instead of €150 and €350. ([#127](https://github.com/enr-beck/cubicle-survivors/pull/127))

## [0.1.127] - 2026-12-27

### Added
- Developer: a new character with the Rubber Duck, a companion that waddles to the enemies on its own and squeaks at them. Promoted, it becomes the Duck Squad with eight ducks. You unlock the weapon by defeating the hacker. ([#123](https://github.com/enr-beck/cubicle-survivors/pull/123))
- Graphic designer: a new character with the Graphics Pen, which leaves a sticky trail of paint as you walk. With its promotion, the Fill Tool, a closed loop fills up and hits everyone inside. You unlock the weapon by winning in the canteen. ([#123](https://github.com/enr-beck/cubicle-survivors/pull/123))
- Two pieces of gear: with the Energy Drink the dodge roll recharges sooner, with the Print Approval all weapons deal more damage to bosses. ([#123](https://github.com/enr-beck/cubicle-survivors/pull/123))
- Workshop: Ducklings and Giant Duck for the Rubber Duck, Fineliner and Broad Brush for the Graphics Pen. At tier 3, every fifth squeak reaches almost twice as far and every tenth hit of the trail deals triple damage. ([#123](https://github.com/enr-beck/cubicle-survivors/pull/123))

### Changed
- "Password changed" and "Clean plate" now unlock the two new weapons instead of bringing €150 and €300. ([#123](https://github.com/enr-beck/cubicle-survivors/pull/123))

## [0.1.126] - 2026-12-27

### Changed
- Weapons, gear and projectiles are drawn in more detail, from the seams of the office chair to the grooves of the foam blaster, and look as rounded as the figures. Flying projectiles have a small shadow on the floor. ([#126](https://github.com/enr-beck/cubicle-survivors/pull/126))

## [0.1.125] - 2026-12-27

### Changed
- The floor coverings to buy are as finely drawn as the built-in floors: floorboards with grain and knots, polished tiles, blades of grass with clover and daisies, a play rug with houses, trees and zebra crossings, and a cinema carpet with confetti. ([#125](https://github.com/enr-beck/cubicle-survivors/pull/125))

## [0.1.124] - 2026-12-27

### Added
- Tier 3 for every starting weapon, with an effect of its own: staples pin enemies down, the laser dazzles, defeated enemies leave small coffee puddles and ten more. It costs materials and three golden stamps, which final bosses leave behind from stress 3 on. ([#119](https://github.com/enr-beck/cubicle-survivors/pull/119))
- Six achievements for materials and weapon tiers. ([#119](https://github.com/enr-beck/cubicle-survivors/pull/119))

## [0.1.123] - 2026-12-27

### Changed
- Finer graphics on every floor: figures and furniture look rounder and cast soft shadows in their own shape, the floors have more structure, from carpet pile to glazed tiles and veined marble, and soup, water and coffee have depth and shine. On large, sharp screens the floors are drawn twice as fine. "Effects: off" leaves out the cast shadows. ([#124](https://github.com/enr-beck/cubicle-survivors/pull/124))

## [0.1.122] - 2026-12-27

### Added
- A weapon that gets promoted makes an entrance: it turns over next to the character, comes back as the super weapon on a golden seal and gets stamped, with a short slow motion and a fanfare. "Effects: low" leaves out the slow motion, "off" the whole entrance. ([#122](https://github.com/enr-beck/cubicle-survivors/pull/122))

## [0.1.121] - 2026-12-27

### Added
- Daylight: the light on the floor follows the clock. In the morning the sun falls through the windows in long patches, at noon they are short and pale, in the afternoon they turn orange and move to the other side until it gets dark. The server room, archive and car park have no windows, there only the ceiling light changes. The patches of sun need “Effects: Full”. ([#121](https://github.com/enr-beck/cubicle-survivors/pull/121))

## [0.1.120] - 2026-12-27

### Added
- Workshop: the other nine starting weapons have two variants each as well: Rolling Stool and Wing Chair, Urgent Email and Newsletter, Pointer Stick and Cross-Line Laser, Canning Ring and Hair Tie, Cactus and Ivy, Precision Blaster and Bouncy Blaster, Hard-Shell Case and Laptop Bag, Flip Chart Sheets and Page Flags, Handheld Fan and Wind Machine. ([#120](https://github.com/enr-beck/cubicle-survivors/pull/120))

## [0.1.119] - 2026-12-27

### Changed
- Privacy notice: the backups of the leaderboard are also kept as encrypted copies on a computer of the operator, for 14 days. ([#115](https://github.com/enr-beck/cubicle-survivors/pull/115))

### Added
- Scripts for encrypted copies of the leaderboard's backups outside the server (for development). ([#115](https://github.com/enr-beck/cubicle-survivors/pull/115))

## [0.1.118] - 2026-12-27

### Added
- Monitoring for the leaderboard: a scheduled workflow checks the service and its daily backup from outside, GitHub sends an email when something is wrong (for development). ([#114](https://github.com/enr-beck/cubicle-survivors/pull/114))

## [0.1.117] - 2026-12-27

### Changed
- The pictures in the README show the new displays during a run (for development). ([#118](https://github.com/enr-beck/cubicle-survivors/pull/118))

## [0.1.116] - 2026-12-27

### Added
- Weapon tiers: use your materials to strengthen a character's starting weapon in the HR office under “Team”. Tier 1 brings 15% more damage, tier 2 30% more damage and shorter pauses, for mugs a faster spin. It works with every variant from the workshop and in the boss marathon, but not in the daily shift. ([#117](https://github.com/enr-beck/cubicle-survivors/pull/117))

## [0.1.115] - 2026-12-27

### Added
- The controls have a screen of their own with pictures of the keys, reachable from the start screen. ([#116](https://github.com/enr-beck/cubicle-survivors/pull/116))

### Changed
- The start screen is now a desk: character, workplace, workday and performance target lie on it as picture cards, with the open title picture above. Phones get a clipboard, and a layout of their own in landscape. ([#116](https://github.com/enr-beck/cubicle-survivors/pull/116))
- During a run a staff badge shows your portrait, health and level, experience grows along a ruler, and bosses and events have a door sign with a picture. ([#116](https://github.com/enr-beck/cubicle-survivors/pull/116))

## [0.1.114] - 2026-12-27

### Fixed
- The check for the number of enemies per floor no longer fails by chance when a new enemy in the server room appears on a live cable (for development). ([#111](https://github.com/enr-beck/cubicle-survivors/pull/111))

## [0.1.113] - 2026-12-27

### Added
- Shared leaderboard for the daily shift: choose a name and compare your best run of the day with everyone else. Taking part is voluntary, needs no account, and you can delete everything at any time. The start screen has a privacy notice and an imprint. ([#112](https://github.com/enr-beck/cubicle-survivors/pull/112))

## [0.1.112] - 2026-12-27

### Changed
- When levelling up, every piece of gear shows which weapon it promotes, and every weapon shows from the start which gear it needs. The hint is highlighted if you already carry the counterpart, otherwise it is paler. Anything you have not unlocked yet appears as “???”. ([#113](https://github.com/enr-beck/cubicle-survivors/pull/113))

## [0.1.111] - 2026-12-27

### Added
- Materials: every floor has its own, from paper clips to motor oil. Bosses leave some behind, and three times a day a find spot appears: stand in the circle for a moment to collect it. Final bosses from stress 3 on also drop golden stamps. You keep everything even if you lose, and the HR office shows it under Team. Soon it will strengthen your starting weapons. Not in the daily shift and the boss marathon. ([#110](https://github.com/enr-beck/cubicle-survivors/pull/110))
- The simulation shows how much material the bot collects per run (for development). ([#110](https://github.com/enr-beck/cubicle-survivors/pull/110))

## [0.1.110] - 2026-12-27

### Changed
- The server room is slightly easier: enemies there have about 7% less health, bosses stay the same. It had become harder than intended. ([#109](https://github.com/enr-beck/cubicle-survivors/pull/109))

## [0.1.109] - 2026-12-27

### Added
- Workshop in the HR office, under Team: once you survive a day with a character, you can rebuild their starting weapon there for €300 per variant and switch for free afterwards. Variants play differently but are about as strong. They don't count in the daily shift. ([#108](https://github.com/enr-beck/cubicle-survivors/pull/108))
- The first four weapons have two variants each: Heavy-Duty Stapler and Plier Stapler, Espresso Cups and Jumbo Mugs, Single-Hole Punch and Confetti Cannon, Ristretto and Filter Coffee. ([#108](https://github.com/enr-beck/cubicle-survivors/pull/108))
- `--variant` in the simulation measures a variant (for development). ([#108](https://github.com/enr-beck/cubicle-survivors/pull/108))

## [0.1.108] - 2026-12-27

### Added
- Screens for the leaderboard of the daily shift, the privacy notice and the imprint. They stay hidden until the service is live (for development). ([#107](https://github.com/enr-beck/cubicle-survivors/pull/107))

## [0.1.107] - 2026-12-27

### Added
- Service for a shared leaderboard of the daily shift, with setup and deployment for the server of Quadrant Reign. It is not live yet (for development). ([#105](https://github.com/enr-beck/cubicle-survivors/pull/105))

### Changed
- In the daily shift, enemies only bring points until 17:00. After that, only bosses and a quick win do, so it no longer pays to let the last boss live. ([#105](https://github.com/enr-beck/cubicle-survivors/pull/105))

## [0.1.106] - 2026-12-26

### Changed
- Browser tests on GitHub finish faster: desktop and phone size run at the same time, and the check of all screens draws the game smaller (for development). ([#106](https://github.com/enr-beck/cubicle-survivors/pull/106))

### Fixed
- The test of the boss portrait no longer fails at random in phone size (for development). ([#106](https://github.com/enr-beck/cubicle-survivors/pull/106))

## [0.1.105] - 2026-12-26

### Changed
- On large screens, the HR office uses the space on both sides: more characters, floors, upgrades and achievements side by side, less scrolling. ([#104](https://github.com/enr-beck/cubicle-survivors/pull/104))

## [0.1.104] - 2026-12-26

### Changed
- The open-plan office is slightly harder again: about 9% more enemies come. It had become easier than intended. ([#103](https://github.com/enr-beck/cubicle-survivors/pull/103))

## [0.1.103] - 2026-12-26

### Added
- The game now also speaks Spanish and French, and starts in them if your browser prefers them. "What's new?" stays in English there. ([#102](https://github.com/enr-beck/cubicle-survivors/pull/102))

### Changed
- On the start screen, the language is now a list with full names. ([#102](https://github.com/enr-beck/cubicle-survivors/pull/102))

### Fixed
- In the statistics, long names no longer push the numbers out of their row on a phone. ([#102](https://github.com/enr-beck/cubicle-survivors/pull/102))

## [0.1.102] - 2026-12-26

### Added
- Internship report from 11:00, a thick stack of paper that gets smaller and faster with every hit. On floors without much paper it stays away. ([#100](https://github.com/enr-beck/cubicle-survivors/pull/100))
- Swivel chair racer from 14:00. He takes a run-up, races straight ahead, bounces off furniture and is dizzy afterwards. ([#100](https://github.com/enr-beck/cubicle-survivors/pull/100))
- Tax auditor from 15:00. His shield of files stops everything except puddles and plants, so hit him from behind. ([#100](https://github.com/enr-beck/cubicle-survivors/pull/100))
- Works council member from 16:00. The first hit on every enemy near him bounces off. ([#100](https://github.com/enr-beck/cubicle-survivors/pull/100))
- Three colleagues who each stay on one floor from 13:00: the birthday colleague in the open-plan office hands out cake that heals enemies unless you snatch it, the system administrator in the server room closes off your way with barrier tape, and the queue jumper in the canteen shoves everyone aside. ([#100](https://github.com/enr-beck/cubicle-survivors/pull/100))

### Changed
- The new enemies replace some of the file binders, thieves, copiers and colleagues instead of coming on top. ([#100](https://github.com/enr-beck/cubicle-survivors/pull/100))

## [0.1.101] - 2026-12-26

### Added
- New weapon: The fan blows away whoever comes too close. You unlock it with the achievement "Update postponed" by winning in the server room. ([#101](https://github.com/enr-beck/cubicle-survivors/pull/101))
- New gear: The extension cord makes all weapons knock enemies back further. With it, the fan gets promoted to the air conditioning, whose icy gusts briefly freeze enemies. ([#101](https://github.com/enr-beck/cubicle-survivors/pull/101))
- New character: The building engineer starts with the fan and has 40% more knockback. ([#101](https://github.com/enr-beck/cubicle-survivors/pull/101))
- When pausing, the table of all values also shows the knockback. ([#101](https://github.com/enr-beck/cubicle-survivors/pull/101))

### Changed
- The achievement "Update postponed" now unlocks the fan instead of paying €250. ([#101](https://github.com/enr-beck/cubicle-survivors/pull/101))

## [0.1.100] - 2026-12-26

### Added
- Closing credits after every win in the car park: you get into your old car and drive into the sunset, while the text tells what became of all twenty-two bosses. Any key or tap skips them. ([#99](https://github.com/enr-beck/cubicle-survivors/pull/99))
- Once you have won in the car park, you can watch the credits again in the HR office, under achievements. ([#99](https://github.com/enr-beck/cubicle-survivors/pull/99))
- A music track of their own for the credits. ([#99](https://github.com/enr-beck/cubicle-survivors/pull/99))

## [0.1.99] - 2026-12-26

### Added
- The car park has its own enemies: parking ticket, exhaust cloud, jerrycan, car alarm, stack of tyres, satnav, marten and charging station. ([#98](https://github.com/enr-beck/cubicle-survivors/pull/98))
- The car park appears in the daily shift, on about one day in ten. ([#98](https://github.com/enr-beck/cubicle-survivors/pull/98))

### Changed
- Enemies in the car park deal 9% more damage, it was no harder than the executive floor. ([#98](https://github.com/enr-beck/cubicle-survivors/pull/98))

## [0.1.98] - 2026-12-26

### Added
- The pay station as the boss at 12:00 in the car park. It spits tickets and closes barriers around you while coins drop from above. One side stays open, or you roll through the arms. ([#97](https://github.com/enr-beck/cubicle-survivors/pull/97))
- The parking attendant as the boss at 15:00 in the car park. He throws wheel clamps, calls a tow truck and announces no stopping, during which you must not stand still. ([#97](https://github.com/enr-beck/cubicle-survivors/pull/97))
- Achievements "Exact change" and "Free parking" for the two of them. ([#97](https://github.com/enr-beck/cubicle-survivors/pull/97))

### Changed
- The boss marathon now has twenty-two bosses, the company car comes last. ([#97](https://github.com/enr-beck/cubicle-survivors/pull/97))

## [0.1.97] - 2026-12-26

### Added
- Every boss now has an achievement of its own. Eleven are new, for example "Password changed" for the hacker and "Good dog" for the guard dog. They bring between €100 and €250 each. ([#96](https://github.com/enr-beck/cubicle-survivors/pull/96))

### Changed
- "Paper jam cleared" now only counts the printer and "Meeting adjourned" only the meeting. Anyone who already has them keeps them. ([#96](https://github.com/enr-beck/cubicle-survivors/pull/96))

## [0.1.96] - 2026-12-26

### Added
- The pause screen shows a card with the current values for every weapon and what every piece of gear gives in total. ([#95](https://github.com/enr-beck/cubicle-survivors/pull/95))

### Changed
- Instead of only the bonuses, the pause screen lists all values of your character. Hover or tap to see where a value comes from, for example character, shop or gear. ([#95](https://github.com/enr-beck/cubicle-survivors/pull/95))

## [0.1.95] - 2026-12-26

### Added
- Underground car park as the seventh and last floor. Cars drive along the lanes and hit you and your enemies, but wait at the barriers. A yellow light means that a barrier is about to open. It opens with a win on the executive floor and pays two and a half times as much as the open-plan office. ([#94](https://github.com/enr-beck/cubicle-survivors/pull/94))
- The boss's company car as the final boss. It races along a line shown beforehand, flashes its headlights and calls a motorcade. When the engine gives out, the boss gets out and carries on on foot. ([#94](https://github.com/enr-beck/cubicle-survivors/pull/94))
- Achievement "Drive home safely" for a win in the car park and five music tracks for it. ([#94](https://github.com/enr-beck/cubicle-survivors/pull/94))

## [0.1.94] - 2026-12-26

### Added
- Coffee machine as a new boss in the open-plan office. At 12:00 it takes turns with the printer. It splashes hot puddles at your feet and ahead of you, and its steam jet turns around once. Walk out of its circle or roll through it. ([#93](https://github.com/enr-beck/cubicle-survivors/pull/93))

### Changed
- The boss marathon now has nineteen bosses. "Paper jam cleared" also counts the coffee machine. ([#93](https://github.com/enr-beck/cubicle-survivors/pull/93))

## [0.1.93] - 2026-12-26

### Added
- The archive has its own enemies: index card, bat, archive box, microfilm reader, bundle of files with loose sheets, inventory list, archive mouse and fax machine. They are as strong as their counterparts in the open-plan office. ([#92](https://github.com/enr-beck/cubicle-survivors/pull/92))
- Picture of the archive in the README (for development). ([#92](https://github.com/enr-beck/cubicle-survivors/pull/92))

### Changed
- The archive now takes part in the daily shift. The open-plan office still appears on about 40% of the days, the five other floors on 12% each. ([#92](https://github.com/enr-beck/cubicle-survivors/pull/92))

## [0.1.92] - 2026-12-26

### Added
- The archive has its own bosses at 12:00 and 15:00. The rolling shelf sends two shelf walls towards you, each with a gap to slip through. The data protection officer blacks out strips of the floor, and when the deletion deadline is running, only the green circle is safe. ([#91](https://github.com/enr-beck/cubicle-survivors/pull/91))

### Changed
- The boss marathon now has eighteen bosses. "Paper jam cleared" and "Meeting adjourned" also count the two new ones. ([#91](https://github.com/enr-beck/cubicle-survivors/pull/91))

### Fixed
- A check of the game rules failed at random (for development). ([#91](https://github.com/enr-beck/cubicle-survivors/pull/91))

## [0.1.91] - 2026-12-26

### Added
- Archive as a new floor between the mail room and the executive floor: narrow aisles between shelves and little light. Ceiling lamps switch on where you walk, and also for bosses and special enemies. It opens with a win in the mail room and pays twice as much as the open-plan office. ([#89](https://github.com/enr-beck/cubicle-survivors/pull/89))
- The forgotten archivist is the final boss of the archive. The index cards come back, shelves fall on you, and between three lanterns in the dark only the real one swings. ([#89](https://github.com/enr-beck/cubicle-survivors/pull/89))
- Achievement "Case closed" for defeating the archivist, with €400, and five music tracks for the archive. ([#89](https://github.com/enr-beck/cubicle-survivors/pull/89))

### Changed
- The executive floor now opens with a win in the archive, even if you could already play it. It pays 125% more than the open-plan office instead of 100% more, and its achievement brings €450 instead of €400. ([#89](https://github.com/enr-beck/cubicle-survivors/pull/89))

## [0.1.90] - 2026-12-26

### Added
- Status effects: sticky notes make enemies stuck, spilled coffee scalds them and the mass email confuses them. Two matching weapons each then deal 25% more damage, for example the stapler to stuck enemies. The cards of new weapons and the sidebar name the pairs. ([#90](https://github.com/enr-beck/cubicle-survivors/pull/90))

### Changed
- Scalded enemies keep burning for two seconds after leaving the puddle, confused ones stumble around for a second. Bosses burn too, but do not get confused. ([#90](https://github.com/enr-beck/cubicle-survivors/pull/90))
- Enemies on the executive floor deal 5% more damage, because the combinations make it easier. ([#90](https://github.com/enr-beck/cubicle-survivors/pull/90))

## [0.1.89] - 2026-12-26

### Added
- Sticky notes as a new weapon: they stick to enemies, slow them down and burst after a moment. Promoted to Paper Chaos, every burst sends more notes to the neighbours. The achievement "Fully equipped" unlocks them, for three pieces of gear at level 5 in one run. ([#88](https://github.com/enr-beck/cubicle-survivors/pull/88))
- Highlighter as new gear: 6% more chance of critical hits per level, for all weapons. ([#88](https://github.com/enr-beck/cubicle-survivors/pull/88))
- The project manager as the twelfth character. She starts with sticky notes and lands critical hits more often, but has less health. ([#88](https://github.com/enr-beck/cubicle-survivors/pull/88))
- Plan for status effects in the backlog (for development). ([#88](https://github.com/enr-beck/cubicle-survivors/pull/88))

### Changed
- "Company outing" now also needs a win with the project manager. If you already have the achievement, you keep it. ([#88](https://github.com/enr-beck/cubicle-survivors/pull/88))

## [0.1.88] - 2026-12-26

### Added
- The mail room has its own enemies: postage stamp, airmail letter, parcel, doorbell, mailbag with letters, customs form, carrier pigeon and franking machine. They are as strong as their counterparts in the open-plan office. ([#87](https://github.com/enr-beck/cubicle-survivors/pull/87))
- Picture of the mail room in the README (for development). ([#87](https://github.com/enr-beck/cubicle-survivors/pull/87))

### Changed
- The mail room now takes part in the daily shift. The open-plan office still appears on about 40% of the days, the four other floors on 15% each. ([#87](https://github.com/enr-beck/cubicle-survivors/pull/87))
- Enemies in the mail room deal 4% more damage. ([#87](https://github.com/enr-beck/cubicle-survivors/pull/87))

## [0.1.87] - 2026-12-26

### Added
- The pneumatic tube is waiting in the mail room at 12:00 instead of the printer. It disappears into the floor and shoots out of one of three openings. ([#86](https://github.com/enr-beck/cubicle-survivors/pull/86))
- The guard dog comes at 15:00 instead of the meeting. It leaps at you three times and barks you away. Afterwards it is out of breath and takes 50% more damage. ([#86](https://github.com/enr-beck/cubicle-survivors/pull/86))

### Changed
- The boss marathon now also leads through the mail room and has fifteen bosses instead of twelve. ([#86](https://github.com/enr-beck/cubicle-survivors/pull/86))
- Enemies in the mail room deal 10% more damage, and 3% more of them come. With the new bosses the bot had won too often. ([#86](https://github.com/enr-beck/cubicle-survivors/pull/86))

## [0.1.86] - 2026-12-26

### Added
- Mail room as a new floor between the canteen and the executive floor: conveyor belts carry you and the enemies along, and parcels fall from chutes. It opens with a win in the canteen and pays 75% more. ([#85](https://github.com/enr-beck/cubicle-survivors/pull/85))
- The parcel sorting machine is the final boss of the mail room. It pulls you in on its belts, drops fragile parcels and scans the room with a beam you can roll through. ([#85](https://github.com/enr-beck/cubicle-survivors/pull/85))
- Achievement "Return to sender" for defeating it, with €350, and five music tracks for the mail room. ([#85](https://github.com/enr-beck/cubicle-survivors/pull/85))
- `test.s` passes the attacks of the board and the sorting machine on to the bot (for development). ([#85](https://github.com/enr-beck/cubicle-survivors/pull/85))

### Changed
- The executive floor now opens with a win in the mail room, even if you could already play it. It pays twice as much as the open-plan office instead of 75% more, and its achievement brings €400 instead of €350. ([#85](https://github.com/enr-beck/cubicle-survivors/pull/85))
- The executive floor is harder: enemies deal 19% more damage, and 6% more of them come. The bot had won there more often than in the canteen. ([#85](https://github.com/enr-beck/cubicle-survivors/pull/85))

## [0.1.85] - 2026-12-26

### Changed
- CI no longer runs when only Markdown files change, apart from the two changelogs (for development). ([#84](https://github.com/enr-beck/cubicle-survivors/pull/84))

## [0.1.84] - 2026-12-26

### Added
- Backlog entry for more languages: order, timing and what to keep in mind (for development). ([#83](https://github.com/enr-beck/cubicle-survivors/pull/83))

## [0.1.83] - 2026-12-26

### Changed
- On the first start, the game picks its language from the preferred languages of the browser. If none of them has a translation, it starts in English. ([#82](https://github.com/enr-beck/cubicle-survivors/pull/82))

## [0.1.82] - 2026-12-26

### Added
- The README shows whether the latest CI run passed (for development). ([#81](https://github.com/enr-beck/cubicle-survivors/pull/81))

## [0.1.81] - 2026-12-26

### Added
- Boss marathon: all twelve bosses one after the other, each on its own floor. It opens with the first win in the open-plan office, and the start screen has a button for it. ([#78](https://github.com/enr-beck/cubicle-survivors/pull/78))
- Achievement "Clean sweep" for defeating all twelve bosses in the marathon, with €500. ([#78](https://github.com/enr-beck/cubicle-survivors/pull/78))
- The simulation can play the marathon with `--mode marathon` (for development). ([#78](https://github.com/enr-beck/cubicle-survivors/pull/78))

## [0.1.80] - 2026-12-26

### Added
- Stapler and foam blaster have a muzzle flash when they fire, also as super weapons. With the effects off there is none. ([#80](https://github.com/enr-beck/cubicle-survivors/pull/80))

## [0.1.79] - 2026-12-26

### Added
- Plan for the mail room, a new place to work before the executive floor: surroundings, bosses, enemies and steps (for development). ([#79](https://github.com/enr-beck/cubicle-survivors/pull/79))

## [0.1.78] - 2026-12-26

### Changed
- Works council and Veto: every bought reshuffle or dismissal that is left pays €10 after a win. ([#77](https://github.com/enr-beck/cubicle-survivors/pull/77))
- Training course: at level 10 there are four cards to pick from at every fifth level. ([#77](https://github.com/enr-beck/cubicle-survivors/pull/77))
- Soft insoles: the dodge roll is ready up to 20% sooner. ([#77](https://github.com/enr-beck/cubicle-survivors/pull/77))
- Thermos flask: it heals twice as much below 30% health. ([#77](https://github.com/enr-beck/cubicle-survivors/pull/77))
- The office shop shows what an upgrade gives you now and at the next level. ([#77](https://github.com/enr-beck/cubicle-survivors/pull/77))

## [0.1.77] - 2026-12-26

### Changed
- Every floor is now harder than the one before: more enemies that deal more damage, a little in the open-plan office and the most on the executive floor. Each enemy gives slightly less XP in return, so the total stays about the same. This also applies in the daily shift. ([#76](https://github.com/enr-beck/cubicle-survivors/pull/76))
- The overview of enemies shows damage and XP for the selected floor. ([#76](https://github.com/enr-beck/cubicle-survivors/pull/76))

## [0.1.76] - 2026-12-26

### Added
- The executive floor has its own enemies: business card, paper plane, safe, conference spider, org chart, presentation, piggy bank and signature machine. They behave like their colleagues in the open-plan office. ([#75](https://github.com/enr-beck/cubicle-survivors/pull/75))

### Changed
- The daily shift also takes place on the executive floor, on about every fifth day. The open-plan office comes up on about 40% of the days, the server room and the canteen on 20% each. ([#75](https://github.com/enr-beck/cubicle-survivors/pull/75))
- Picture of the executive floor in the README (for development). ([#75](https://github.com/enr-beck/cubicle-survivors/pull/75))

## [0.1.75] - 2026-12-26

### Added
- Overview of enemies in the HR office under Achievements: who appears on which floor, with health, damage, speed and how often you have defeated them there. Anyone you have never defeated is only a shadow. ([#74](https://github.com/enr-beck/cubicle-survivors/pull/74))

## [0.1.74] - 2026-12-26

### Added

- New boss on the executive floor at 12:00: the paper shredder. It sucks in you, enemies and XP. Enemies fall apart inside, and afterwards it throws all of the XP back out. ([#72](https://github.com/enr-beck/cubicle-survivors/pull/72))
- New boss on the executive floor at 15:00: the supervisory board in a golf cart. It runs over everyone in its way, and its golf balls bounce off the edge of the screen once. ([#72](https://github.com/enr-beck/cubicle-survivors/pull/72))
- Large portraits for the paper shredder, the supervisory board and the board when they make their entrance. ([#72](https://github.com/enr-beck/cubicle-survivors/pull/72))

## [0.1.73] - 2026-12-26

### Added

- Five stress levels on every floor, chosen below the workday. Each adds a drawback and keeps the previous ones: half the healing, 40% more damage from enemies, a slower dodge roll, two bosses at once and tougher enemies. Each level pays 10% more. ([#73](https://github.com/enr-beck/cubicle-survivors/pull/73))
- The first win on a floor opens stress 1 there, a win at the highest open level the next one. Floors you have already won count. The daily shift stays without stress. ([#73](https://github.com/enr-beck/cubicle-survivors/pull/73))
- The statistics show runs and wins per stress level. ([#73](https://github.com/enr-beck/cubicle-survivors/pull/73))

## [0.1.72] - 2026-12-26

### Changed
- All comments in the code, test names and messages of tests and scripts are now in English (for development). ([#71](https://github.com/enr-beck/cubicle-survivors/pull/71))

## [0.1.71] - 2026-12-26

### Added
- New place to work: the executive floor. It opens once you win in the canteen and pays 75% more. You are faster on polished marble, and revolving doors carry you to the other side. Nothing can hurt you inside, but enemies are flung out. ([#70](https://github.com/enr-beck/cubicle-survivors/pull/70))
- New final boss: the board. Its three members protect each other, only the one who has the floor takes full damage. You win once all three are defeated. ([#70](https://github.com/enr-beck/cubicle-survivors/pull/70))
- Five music tracks for the executive floor and the achievement “Voted out” for €350. ([#70](https://github.com/enr-beck/cubicle-survivors/pull/70))

## [0.1.70] - 2026-12-26

### Added
- Large portraits of all eleven characters in the HR office, also in the outfit you bought. ([#69](https://github.com/enr-beck/cubicle-survivors/pull/69))
- Every boss shows its portrait in a corner of the screen when it appears. It never blocks the controls and makes way when danger is behind it. With “Effects: off” there is no portrait. ([#69](https://github.com/enr-beck/cubicle-survivors/pull/69))

## [0.1.69] - 2026-12-26

### Added
- Characters, enemies and bosses blink now and then, and hair and bags swing along when walking. With “reduced motion” on your device, both stay still. ([#68](https://github.com/enr-beck/cubicle-survivors/pull/68))

### Changed
- Walking looks smoother: twelve drawings per cycle instead of two, for your character, enemies and bosses. Feet move against each other and lift off the floor. ([#68](https://github.com/enr-beck/cubicle-survivors/pull/68))

## [0.1.68] - 2026-12-26

### Fixed
- Leftover merge conflict markers in the rule checks and the documentation, which blocked publishing (for development). ([#67](https://github.com/enr-beck/cubicle-survivors/pull/67))

## [0.1.67] - 2026-12-26

### Added
- Setting “Camera”: “Close” enlarges the playing field so that details are easier to see, but you spot enemies later. Nothing else changes, also not in the daily shift. ([#66](https://github.com/enr-beck/cubicle-survivors/pull/66))

## [0.1.66] - 2026-12-26

### Changed
- README, CLAUDE.md and all planning documents are now in English, and so are new comments, commit messages and pull requests (for development). ([#65](https://github.com/enr-beck/cubicle-survivors/pull/65))

## [0.1.65] - 2026-12-26

### Changed
- The daily shift now includes everything right away: all characters, the canteen, all weapons and gear, small bonuses and the dodge roll. Until now most of this was due to start on January 1, 2027. ([#64](https://github.com/enr-beck/cubicle-survivors/pull/64))

### Removed
- Saves from earlier versions are no longer converted. Money, achievements, characters and purchases in a current save stay. Rubber band and potted plant now always need their current achievements. ([#64](https://github.com/enr-beck/cubicle-survivors/pull/64))

## [0.1.64] - 2026-12-26

### Added
- Backlog lists the order of all seven places to work, with ideas for a mail room, a basement archive, an underground car park and closing credits (for development). ([#62](https://github.com/enr-beck/cubicle-survivors/pull/62))
- Backlog has three more ideas: a boss marathon, status effects and a workshop for starting weapons (for development). ([#62](https://github.com/enr-beck/cubicle-survivors/pull/62))

## [0.1.63] - 2026-12-26

### Added
- Pictures of all three floors and all eleven characters in the README, with a short paragraph in English (for development). ([#60](https://github.com/enr-beck/cubicle-survivors/pull/60))

## [0.1.62] - 2026-12-26

### Changed
- “Effects: full” now always includes the graphics card effects: more glow, and shockwaves, the fire alarm and the hacker distort the picture. ([#63](https://github.com/enr-beck/cubicle-survivors/pull/63))

### Removed
- The trial setting “Graphics card”, which is no longer needed. ([#63](https://github.com/enr-beck/cubicle-survivors/pull/63))

## [0.1.61] - 2026-12-26

### Fixed
- With full effects, the playing field no longer turns completely white after some enemies are defeated, for example copies made by the copier. ([#61](https://github.com/enr-beck/cubicle-survivors/pull/61))

## [0.1.60] - 2026-12-26

### Added
- Plan for the executive floor, the fourth place to work: surroundings, bosses, enemies and steps (for development). ([#59](https://github.com/enr-beck/cubicle-survivors/pull/59))

## [0.1.59] - 2026-12-26

### Changed
- Nine of the 14 upgrades in the shop now go up to level 10, in smaller steps. Pay rise, magnetic name tag, meal vouchers and thermos flask can also reach a higher maximum than before. ([#55](https://github.com/enr-beck/cubicle-survivors/pull/55))
- All upgrade prices now depend on how much the upgrade helps. First levels are often cheaper, everything together costs more. What you already bought is converted: it is at least as strong as before, and you get back anything you overpaid. ([#55](https://github.com/enr-beck/cubicle-survivors/pull/55))

## [0.1.58] - 2026-12-26

### Added
- When a new version is out, a bar at the top of the screen says so, with a button to reload. During a run it waits until the run is over. ([#57](https://github.com/enr-beck/cubicle-survivors/pull/57))

## [0.1.57] - 2026-12-26

### Changed
- Level-up cards show exactly what changes, such as “+40% damage” or “+1 mug” instead of “More damage”. Drawbacks are marked in red, and promotions list their values too. ([#58](https://github.com/enr-beck/cubicle-survivors/pull/58))
- The magnet states its pickup range: 30% larger per level. ([#58](https://github.com/enr-beck/cubicle-survivors/pull/58))

## [0.1.56] - 2026-12-26

### Added
- Dodge roll: press the space bar, A on a controller or the new button on a phone to roll a short way on your office chair. Nothing can hurt you while you roll, and the ring at your feet shows when you can roll again. The daily shift has it from 1 January 2027. ([#56](https://github.com/enr-beck/cubicle-survivors/pull/56))

### Changed
- Enemies can take 8% more damage, 18% in the canteen, to make up for the dodge roll. Bosses stay the same. ([#56](https://github.com/enr-beck/cubicle-survivors/pull/56))

## [0.1.55] - 2026-12-26

### Added
- New trial setting “Graphics card”: more glow, and shockwaves, the fire alarm and the hacker distort the picture. Off by default. ([#54](https://github.com/enr-beck/cubicle-survivors/pull/54))

## [0.1.54] - 2026-12-26

### Added
- Defeated enemies fall apart into pieces, paper scraps, crumbs, splinters, sparks or drops, depending on what they are. ([#53](https://github.com/enr-beck/cubicle-survivors/pull/53))
- Light in every workplace: ceiling lamps cast cones of light, screens, server lights and the laser pointer glow, and the light turns warmer towards the end of the day. ([#53](https://github.com/enr-beck/cubicle-survivors/pull/53))
- Bosses enter with a moment of slow motion, a harmless shockwave and swaying lamps. Promotions shine in gold. ([#53](https://github.com/enr-beck/cubicle-survivors/pull/53))
- Office chairs and briefcases leave trails, and coffee steams. ([#53](https://github.com/enr-beck/cubicle-survivors/pull/53))
- New setting “Effects” with the choices off, low and full. ([#53](https://github.com/enr-beck/cubicle-survivors/pull/53))

## [0.1.53] - 2026-12-26

### Added
- Settings on the title screen and in the pause menu: separate volume for music and sound effects, language, full screen, resolution and screen shake. ([#52](https://github.com/enr-beck/cubicle-survivors/pull/52))

## [0.1.52] - 2026-12-26

### Changed
- Finer graphics in the server room and the canteen too: enemies, bosses and furniture have light, shadow and many small details. ([#51](https://github.com/enr-beck/cubicle-survivors/pull/51))
- Both floors have more detailed tiles and small clutter such as screws, labels, napkins and straws. It is only decoration and never blocks your way. ([#51](https://github.com/enr-beck/cubicle-survivors/pull/51))

## [0.1.51] - 2026-12-26

### Added
- Fourteen new pieces of background music: every workplace now has five of its own, shuffled anew in every run. ([#50](https://github.com/enr-beck/cubicle-survivors/pull/50))

### Changed
- The music you already know now plays only in the open-plan office. ([#50](https://github.com/enr-beck/cubicle-survivors/pull/50))

## [0.1.50] - 2026-12-26

### Changed
- Finer graphics in the open-plan office: characters, enemies, bosses and furniture have light, shadow and many small details. ([#46](https://github.com/enr-beck/cubicle-survivors/pull/46))
- The office floor is livelier, with paper, cables, stains and rugs, and there are three different desks. The clutter is only decoration and never blocks your way. ([#46](https://github.com/enr-beck/cubicle-survivors/pull/46))

### Fixed
- The leaves of the office plants are no longer cut off at the sides. ([#46](https://github.com/enr-beck/cubicle-survivors/pull/46))

## [0.1.49] - 2026-12-26

### Fixed
- The canteen shows its tray trolleys again instead of the Wheeled Suitcase. ([#48](https://github.com/enr-beck/cubicle-survivors/pull/48))

## [0.1.48] - 2026-12-26

### Changed
- The German notes on the controller now say “scrollt” instead of the ambiguous “rollt” (for development). ([#49](https://github.com/enr-beck/cubicle-survivors/pull/49))

## [0.1.47] - 2026-12-26

### Added
- Play with a controller: walk with the left stick or the D-pad and choose in every menu the same way. A selects, B goes back, Start pauses, LB and RB switch sections in the HR office, the right stick scrolls and Back turns the sound on or off. ([#47](https://github.com/enr-beck/cubicle-survivors/pull/47))
- The game pauses when the controller loses its connection during a run. ([#47](https://github.com/enr-beck/cubicle-survivors/pull/47))

## [0.1.46] - 2026-12-26

### Added
- Statistics in the HR office, under Achievements: from now on the game counts your runs and wins per workplace, workday, character and number of upgrades bought. The daily shift is counted separately, and everything stays on your device. ([#45](https://github.com/enr-beck/cubicle-survivors/pull/45))

## [0.1.45] - 2026-12-26

### Added
- When you level up or pause, a sidebar shows your weapons, your gear and the sum of all your current bonuses. ([#44](https://github.com/enr-beck/cubicle-survivors/pull/44))
- Hover over a weapon or gear icon there, or tap it on a phone, to see what it does and how much it gives you. ([#44](https://github.com/enr-beck/cubicle-survivors/pull/44))

## [0.1.44] - 2026-12-26

### Added
- Dismiss: once per run, strike a weapon or piece of gear from the offers when you level up, and it stays away for the rest of the day. This also works in the daily shift. ([#43](https://github.com/enr-beck/cubicle-survivors/pull/43))
- Eight new upgrades in the shop: more dismissals, slow healing, larger pickup range, a starting weapon at level 2, a pick right at the start, more experience, longer invulnerability after a hit, and more healing from sandwiches and cake. ([#43](https://github.com/enr-beck/cubicle-survivors/pull/43))

### Changed
- Two performance targets are stricter: at most one instead of two pieces of gear, and never below 70% instead of 50% health. ([#43](https://github.com/enr-beck/cubicle-survivors/pull/43))

## [0.1.43] - 2026-12-26

### Added
- New weapon **Briefcase**: flies to the nearest enemy and comes back, hitting both ways. With the new File Cart, which makes projectiles bigger, it can be promoted to the Wheeled Suitcase, which drags enemies away from you. ([#40](https://github.com/enr-beck/cubicle-survivors/pull/40))
- New character Sales rep, who carries five weapons but only three pieces of gear. ([#40](https://github.com/enr-beck/cubicle-survivors/pull/40))
- The new achievement “Clean bill of health” (defeat the boss without needing the sick note) unlocks the briefcase and the file cart. The daily shift has both from 1 January 2027. ([#40](https://github.com/enr-beck/cubicle-survivors/pull/40))

### Changed
- You now also need the sales rep for the achievement “Company outing”. If you already have it, you keep it. ([#40](https://github.com/enr-beck/cubicle-survivors/pull/40))
- The “Promotion round” target asks the sales rep for three weapons instead of four, which is all they can promote. ([#40](https://github.com/enr-beck/cubicle-survivors/pull/40))

## [0.1.42] - 2026-12-26

### Added
- Once your weapons and gear are maxed out, levelling up offers small bonuses that stack without limit: 2% more damage, 1% more speed or 5 more health. In the daily shift they start on January 1, 2027. ([#42](https://github.com/enr-beck/cubicle-survivors/pull/42))

## [0.1.41] - 2026-12-26

### Changed
- Every boss now starts from a round number of health. The bosses at 12:00 and 15:00 and the head cook are slightly tougher. ([#41](https://github.com/enr-beck/cubicle-survivors/pull/41))

## [0.1.40] - 2026-12-26

### Added
- A colleague with a cold joins the enemies from 14:00. A red circle shows where she is about to sneeze, and the cloud hurts you and other enemies. ([#39](https://github.com/enr-beck/cubicle-survivors/pull/39))
- The micromanager keeps her distance from 15:00 and watches you. While you are in her field of view, your weapons reload more slowly. ([#39](https://github.com/enr-beck/cubicle-survivors/pull/39))

## [0.1.39] - 2026-12-26

### Changed
- CI checks the game rules and the build in the browser at the same time and no longer installs system packages (for development). ([#38](https://github.com/enr-beck/cubicle-survivors/pull/38))

### Fixed
- On small phones, the heading above the sticky notes could be cut off at the top when you levelled up with a performance target. ([#38](https://github.com/enr-beck/cubicle-survivors/pull/38))

## [0.1.38] - 2026-12-26

### Added
- From January 1, 2027, the daily shift takes place in the canteen on about one day in four. ([#37](https://github.com/enr-beck/cubicle-survivors/pull/37))

### Changed
- The head cook takes a little more to defeat. ([#37](https://github.com/enr-beck/cubicle-survivors/pull/37))

## [0.1.37] - 2026-12-26

### Added
- The canteen has its own enemies: peas, flies, soup tureens, microwaves, gateaux, menu boards, a cutlery thief and a waffle iron. They behave like their counterparts in the office. ([#35](https://github.com/enr-beck/cubicle-survivors/pull/35))
- A soup tureen leaves a slippery puddle when it breaks. ([#35](https://github.com/enr-beck/cubicle-survivors/pull/35))

### Changed
- Some of the hourly announcements in the canteen are new. ([#35](https://github.com/enr-beck/cubicle-survivors/pull/35))

## [0.1.36] - 2026-12-26

### Changed
- The “Promotion round” target now says “Promote 4 weapons” instead of “at least 4”, because you can’t carry more than four. The target itself is unchanged. ([#36](https://github.com/enr-beck/cubicle-survivors/pull/36))

## [0.1.35] - 2026-12-26

### Changed
- Achievements that pay money now each have their own picture instead of the same banknote. Those that unlock a weapon still show the weapon. ([#34](https://github.com/enr-beck/cubicle-survivors/pull/34))

## [0.1.34] - 2026-12-26

### Changed
- The start screen shows the workplace you picked, with its furniture, final boss and enemies. ([#33](https://github.com/enr-beck/cubicle-survivors/pull/33))

## [0.1.33] - 2026-12-25

### Added
- The server room has its own enemies: data packets, hard drives, routers, pop-ups, log files, a data octopus and a backup drive. They behave like their counterparts in the office. ([#32](https://github.com/enr-beck/cubicle-survivors/pull/32))
- Virus mail lies in wait in the server room from 11:00. Get too close and it blows up, hitting enemies as well. Take it out first to defuse it. ([#32](https://github.com/enr-beck/cubicle-survivors/pull/32))

### Changed
- Error messages now replace all sticky notes in the server room, and some of the hourly announcements there are new. ([#32](https://github.com/enr-beck/cubicle-survivors/pull/32))

## [0.1.32] - 2026-12-25

### Changed
- The start screen shows character, workplace, workday and performance target in four boxes right above “Clock in”. Tap a box to change that choice. ([#31](https://github.com/enr-beck/cubicle-survivors/pull/31))

## [0.1.31] - 2026-12-25

### Added
- The dishwasher is the canteen’s boss at 12:00. It throws plates and lets off steam that leaves slippery puddles. ([#30](https://github.com/enr-beck/cubicle-survivors/pull/30))
- The queue is the canteen’s boss at 15:00. It circles you and gets shorter as it takes damage. ([#30](https://github.com/enr-beck/cubicle-survivors/pull/30))

### Changed
- The dishwasher and the queue count for the same achievements as the printer and the meeting. ([#30](https://github.com/enr-beck/cubicle-survivors/pull/30))

## [0.1.30] - 2026-12-25

### Added
- Performance targets: before a workday, stake €100, €250 or €500 on one of five targets, such as at most two weapons or defeating the final boss before 17:45. Hit the target and survive the day to get double back, otherwise the stake is gone. ([#29](https://github.com/enr-beck/cubicle-survivors/pull/29))
- The target and its progress are shown when you level up and in the pause menu. ([#29](https://github.com/enr-beck/cubicle-survivors/pull/29))

## [0.1.29] - 2026-12-25

### Added
- The canteen, a third floor with 50% more pay. Winning in the server room unlocks it. ([#28](https://github.com/enr-beck/cubicle-survivors/pull/28))
- In the canteen you and your enemies slip on soup puddles, and rolling trays hit everyone in their lane. ([#28](https://github.com/enr-beck/cubicle-survivors/pull/28))
- The head cook is the canteen’s boss at 17:00. She strikes with her ladle and sends out soup waves with gaps to slip through. ([#28](https://github.com/enr-beck/cubicle-survivors/pull/28))
- The achievement “Clean plate” with €300 for defeating the head cook. ([#28](https://github.com/enr-beck/cubicle-survivors/pull/28))

## [0.1.28] - 2026-12-25

### Added
- “What's new?” on the start screen shows what has changed in each version, in German and English. ([#26](https://github.com/enr-beck/cubicle-survivors/pull/26))

## [0.1.27] - 2026-12-25

### Added
- Notes on a possible Steam release in the backlog: recommended technology, missing features and what Steam requires (for development).

## [0.1.26] - 2026-12-25

### Added
- This changelog, with one version for every earlier pull request and the first commits (for development).

## [0.1.25] - 2026-12-25

### Changed
- Weapons are unlocked in a new order: the Rubber Band by promoting a weapon, the Potted Plant by surviving the day in the open-plan office, and the Foam Blaster by dealing with 500 enemies within one minute, but only after the first win against the boss. ([#23](https://github.com/enr-beck/cubicle-survivors/pull/23))
- Characters: Intern, Accountant and Barista only need their starting weapon promoted. All others also need to survive the day with it. ([#23](https://github.com/enr-beck/cubicle-survivors/pull/23))
- The rewards of €100 and €200 for “Career ladder” and “Quitting time” moved to “Paper jam cleared” and “Green thumb”. ([#23](https://github.com/enr-beck/cubicle-survivors/pull/23))
- The new order of the characters changes who is on duty in the daily shift from January 1, 2027. ([#23](https://github.com/enr-beck/cubicle-survivors/pull/23))
- Existing saves keep all weapons and characters. ([#23](https://github.com/enr-beck/cubicle-survivors/pull/23))

## [0.1.24] - 2026-12-25

### Added
- Eight outfits to buy with pay in the HR office, from a tie around the head to a crown. They fit every character. ([#22](https://github.com/enr-beck/cubicle-survivors/pull/22))
- Five floorings to buy, such as parquet, lawn and a play mat. Bought once, they can be laid on each floor separately. ([#22](https://github.com/enr-beck/cubicle-survivors/pull/22))
- Outfits and floorings only change the look, so they also show in the daily shift. ([#22](https://github.com/enr-beck/cubicle-survivors/pull/22))

## [0.1.23] - 2026-12-25

### Changed
- The HR office is split into four areas: team, workday, shop and achievements. The areas and “Clock in” stay visible while scrolling, and the current selection is shown above “Clock in”. ([#21](https://github.com/enr-beck/cubicle-survivors/pull/21))

## [0.1.22] - 2026-12-25

### Changed
- Janitor: 130 instead of 150 health, and no longer takes less damage. ([#19](https://github.com/enr-beck/cubicle-survivors/pull/19))
- Intern: 85 instead of 75 health, and 10% more experience. ([#19](https://github.com/enr-beck/cubicle-survivors/pull/19))

## [0.1.21] - 2026-12-25

### Added
- New achievement “Update postponed” for a win in the server room, with a reward of €250. Earlier wins there were not recorded and do not count. ([#18](https://github.com/enr-beck/cubicle-survivors/pull/18))

### Changed
- Floors are described as data, in preparation for the canteen (for development). ([#18](https://github.com/enr-beck/cubicle-survivors/pull/18))

## [0.1.20] - 2026-12-25

### Changed
- Weapons and gear are shown in two labelled groups at the bottom left: weapons square and light, gear round and turquoise. ([#20](https://github.com/enr-beck/cubicle-survivors/pull/20))

## [0.1.19] - 2026-12-25

### Added
- New weapon **Foam Blaster**: fires bursts in the walking direction, and the darts bounce on to other enemies. With the new gear Spare Magazine it can be promoted to the Foam Minigun. ([#16](https://github.com/enr-beck/cubicle-survivors/pull/16))
- New character Working student, who starts with the Foam Blaster. ([#16](https://github.com/enr-beck/cubicle-survivors/pull/16))
- New achievement “Rush hour” (500 enemies within one minute) unlocks Foam Blaster and Spare Magazine. Both appear in the daily shift from January 1, 2027. ([#16](https://github.com/enr-beck/cubicle-survivors/pull/16))

### Changed
- The achievement “Company outing” now also needs the Working student. Whoever has it keeps it. ([#16](https://github.com/enr-beck/cubicle-survivors/pull/16))

## [0.1.18] - 2026-12-25

### Added
- Two bosses of its own for the server room: the **Server Cabinet** (12:00) puts cables under power, the **Hacker** (15:00) teleports and swaps the controls. They replace printer and meeting there and count for the same achievements. ([#17](https://github.com/enr-beck/cubicle-survivors/pull/17))

## [0.1.17] - 2026-12-25

### Added
- **Paper clip thief** (from 12:00): collects experience from the floor and runs away with it. Defeating them returns it double. ([#15](https://github.com/enr-beck/cubicle-survivors/pull/15))
- **Copier** (from 13:00): makes grey copies of enemies nearby, at most six at a time. They disappear when the copier is defeated. ([#15](https://github.com/enr-beck/cubicle-survivors/pull/15))

## [0.1.16] - 2026-12-25

### Added
- Plan for the canteen as the third floor (for development). ([#14](https://github.com/enr-beck/cubicle-survivors/pull/14))

## [0.1.15] - 2026-12-25

### Added
- Browser tests with Playwright in desktop and phone size, including a check that all texts are readable (for development). ([#13](https://github.com/enr-beck/cubicle-survivors/pull/13))

### Changed
- A new version is only published once all checks have passed (for development). ([#13](https://github.com/enr-beck/cubicle-survivors/pull/13))

### Fixed
- The result of the daily shift no longer gets cut off when the text is long. ([#13](https://github.com/enr-beck/cubicle-survivors/pull/13))
- On phones, labels no longer stick out of their column, and level and kills no longer run under the clock. ([#13](https://github.com/enr-beck/cubicle-survivors/pull/13))
- White text on red has more contrast. ([#13](https://github.com/enr-beck/cubicle-survivors/pull/13))

## [0.1.14] - 2026-12-25

### Added
- Two achievements that unlock weapons: “Bulk processing” (300 enemies in one run) for the Office Chair and “Meeting adjourned” (defeat the meeting) for the Mass Email. ([#12](https://github.com/enr-beck/cubicle-survivors/pull/12))

### Changed
- Office Chair and Mass Email are no longer available from the start. Existing saves keep both. ([#12](https://github.com/enr-beck/cubicle-survivors/pull/12))
- While one of these two weapons is locked, enemies are 20% weaker for each of them, so the first runs do not get harder. The daily shift is unchanged. ([#12](https://github.com/enr-beck/cubicle-survivors/pull/12))

## [0.1.13] - 2026-12-25

### Added
- The foam blaster is documented as an idea for a new weapon (for development). ([#11](https://github.com/enr-beck/cubicle-survivors/pull/11))

## [0.1.12] - 2026-12-25

### Changed
- `IDEAS.md` is split into `planning/backlog.md` and `planning/decisions.md` (for development). ([#10](https://github.com/enr-beck/cubicle-survivors/pull/10))

## [0.1.11] - 2026-12-25

### Added
- Ideas for new enemies, bosses and weapons are documented (for development). ([#9](https://github.com/enr-beck/cubicle-survivors/pull/9))

## [0.1.10] - 2026-12-25

### Added
- Five new characters: Accountant (Hole Punch), Barista (Spilled Coffee), Department head (Laser Pointer), Apprentice (Rubber Band) and Gardener (Potted Plant). They appear in the daily shift from January 1, 2027. ([#8](https://github.com/enr-beck/cubicle-survivors/pull/8))
- New achievement “Company outing” for a win with all nine characters. ([#8](https://github.com/enr-beck/cubicle-survivors/pull/8))
- Character cards show bonuses and drawbacks as numbers. ([#8](https://github.com/enr-beck/cubicle-survivors/pull/8))

### Changed
- Characters are unlocked by tasks with their starting weapon instead of money. Characters already bought stay unlocked. ([#8](https://github.com/enr-beck/cubicle-survivors/pull/8))

## [0.1.9] - 2026-12-25

### Added
- The game can be installed as an app and then also runs offline. A new version never interrupts a running game. ([#7](https://github.com/enr-beck/cubicle-survivors/pull/7))

### Changed
- The fonts are part of the game and no longer come from Google Fonts. ([#7](https://github.com/enr-beck/cubicle-survivors/pull/7))

## [0.1.8] - 2026-12-25

### Added
- A progress bar below the clock shows how far the workday is and when the three bosses appear. During overtime it runs to the next boss. ([#6](https://github.com/enr-beck/cubicle-survivors/pull/6))

## [0.1.7] - 2026-12-25

### Fixed
- During a power cut, the glowing eyes sit exactly on the eyes of the enemies, in their real size. ([#5](https://github.com/enr-beck/cubicle-survivors/pull/5))

## [0.1.6] - 2026-12-25

### Added
- The game is available in English. **DE** and **EN** on the start screen switch the language, and the choice is saved. ([#4](https://github.com/enr-beck/cubicle-survivors/pull/4))

### Changed
- The game is now called “Feierabend: Cubicle Survivors” everywhere. ([#4](https://github.com/enr-beck/cubicle-survivors/pull/4))

## [0.1.5] - 2026-12-25

### Added
- The game is published on GitHub Pages: <https://enr-beck.github.io/cubicle-survivors/>. ([#3](https://github.com/enr-beck/cubicle-survivors/pull/3))

### Changed
- HTML, CSS and JavaScript are separate files, the JavaScript is split into ES modules, and Vite builds the page. Opening `index.html` with a double click no longer works, use `npm run dev` instead (for development). ([#3](https://github.com/enr-beck/cubicle-survivors/pull/3))

## [0.1.4] - 2026-12-25

### Added
- `CLAUDE.md` with the rules for working on the game, and a CI that checks the game rules on every push (for development). ([#2](https://github.com/enr-beck/cubicle-survivors/pull/2))

## [0.1.3] - 2026-12-25

### Changed
- File names and identifiers in the code are in English (for development). ([#1](https://github.com/enr-beck/cubicle-survivors/pull/1))
- Saved games are stored under `cubicle-survivors-*`. Older saves are taken over automatically, and the old copy stays untouched. ([#1](https://github.com/enr-beck/cubicle-survivors/pull/1))
- Events and upgrade offers of the daily shift changed once because of the renaming. ([#1](https://github.com/enr-beck/cubicle-survivors/pull/1))

## [0.1.2] - 2026-12-25

### Added
- Checks for the game rules, and a bot that plays workdays to measure the difficulty (for development).

## [0.1.1] - 2026-12-25

### Added
- Ideas, decisions and reference values for the difficulty are documented (for development).

## [0.1.0] - 2026-12-25

### Added
- **First version:** a survivors game set in an office, for the browser. One workday lasts eight minutes, with a boss at 12:00, 15:00 and 17:00 and overtime afterwards.
- Four characters, nine weapons with one promotion each, matching gear, and two floors: open-plan office and server room.
- Three kinds of workday, random events, achievements and the office shop with permanent upgrades.
- Daily shift with the same conditions for everyone and a result to copy.
- Keyboard and touch controls.
