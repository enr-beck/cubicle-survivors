# Changelog

All notable changes to Feierabend: Cubicle Survivors. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

Every pull request gets the next patch version `0.1.<n+1>`, in the order in which they are merged. Headings have a time in UTC and a title. Entries marked “for development” change nothing in the game.

## [0.1.216] - 2027-01-02 15:27 UTC - Sound card for the nightly Firefox tests

### Fixed
- The nightly browser tests in Firefox now have a virtual sound card, without which the test for the music on the start screen always failed (for development). ([#222](https://github.com/enr-beck/cubicle-survivors/pull/222))

## [0.1.215] - 2027-01-01 22:41 UTC - Music on the start screen

### Added
- The music now also plays on the start screen and in all menus behind it. Most browsers only allow sound after your first click, tap or key press. ([#221](https://github.com/enr-beck/cubicle-survivors/pull/221))
- “Music in the background” in the settings decides whether the music goes on while another window, tab or app is in front. It is off at first, then all sound pauses until you come back. ([#221](https://github.com/enr-beck/cubicle-survivors/pull/221))

## [0.1.214] - 2027-01-01 21:00 UTC - D-pad for phones

### Added
- On phones and tablets you can now also walk with a D-pad at the bottom left of the screen. Turn it on in the settings, dragging a finger still works next to it. ([#220](https://github.com/enr-beck/cubicle-survivors/pull/220))

## [0.1.213] - 2027-01-01 17:11 UTC - Steadier mouse wheel test in Firefox

### Fixed
- The nightly test for the mouse wheel above the character details starts at their end, so it no longer fails now and then in Firefox (for development). ([#219](https://github.com/enr-beck/cubicle-survivors/pull/219))

## [0.1.212] - 2027-01-01 16:48 UTC - Names fit on the tiles

### Fixed
- In the HR office, long names of characters such as “Administrativo” no longer get cut off on their tiles in Safari and Firefox. They now break at a sensible place in every browser. ([#218](https://github.com/enr-beck/cubicle-survivors/pull/218))

## [0.1.211] - 2027-01-01 02:48 UTC - Fairer data protection officer

### Changed
- The data protection officer in the archive blacks out fewer strips, they disappear sooner, and her bars and the deletion deadline hurt less. The other enemies in the archive take a little more. ([#217](https://github.com/enr-beck/cubicle-survivors/pull/217))
- The enemies in the mail room take a little more. ([#217](https://github.com/enr-beck/cubicle-survivors/pull/217))
- New targets for the open-plan office at stress 8 and 10 in the nightly report (for development). ([#217](https://github.com/enr-beck/cubicle-survivors/pull/217))

## [0.1.210] - 2027-01-01 01:28 UTC - Nightly browser test in WebKit

### Fixed
- The nightly test for the arrows at the edge waits until the game knows the new window size, so it no longer fails in WebKit (for development). ([#216](https://github.com/enr-beck/cubicle-survivors/pull/216))

## [0.1.209] - 2026-12-31 21:26 UTC - Pictures for your workday

### Changed
- Under “Workday” in the HR office, every floor, workday, stress level and performance target now has a picture. The higher the stress, the redder it gets. ([#215](https://github.com/enr-beck/cubicle-survivors/pull/215))
- The packing list shows your weapons as pictures, those that stay at home are crossed out. ([#215](https://github.com/enr-beck/cubicle-survivors/pull/215))

## [0.1.208] - 2026-12-31 21:10 UTC - Your money always in view

### Changed
- In the HR office, your money is now next to the tabs and stays in view while you scroll, on phones too. ([#214](https://github.com/enr-beck/cubicle-survivors/pull/214))

## [0.1.207] - 2026-12-31 20:48 UTC - Scrolling above the character details

### Fixed
- In the HR office, the mouse wheel now also scrolls down while the pointer is above the details of a character. ([#213](https://github.com/enr-beck/cubicle-survivors/pull/213))

## [0.1.206] - 2026-12-31 20:12 UTC - All characters at a glance

### Changed
- Under “Team” in the HR office you now see all characters as small tiles. Next to them is everything about one of them: bonuses, special ability, progress, seminars, workshop and weapon tier. ([#212](https://github.com/enr-beck/cubicle-survivors/pull/212))
- You can also look at locked characters and see what is missing to unlock them. ([#212](https://github.com/enr-beck/cubicle-survivors/pull/212))
- On phones held upright, tapping a tile slides the details in from below, and “Select” puts the character on duty. ([#212](https://github.com/enr-beck/cubicle-survivors/pull/212))

## [0.1.205] - 2026-12-31 19:47 UTC - A tab for your looks

### Added
- The HR office has a new tab “Looks” for outfit, companion, seat and title. A large preview shows your character with everything you have chosen and changes right away. ([#211](https://github.com/enr-beck/cubicle-survivors/pull/211))

### Changed
- The tabs of the HR office have symbols, so that all five fit on phones too. ([#211](https://github.com/enr-beck/cubicle-survivors/pull/211))
- The gold for your starting weapon is still under “Team”, now right below its tiers. ([#211](https://github.com/enr-beck/cubicle-survivors/pull/211))

## [0.1.204] - 2026-12-31 19:44 UTC - The special ability above the seminars

### Changed
- Above the seminars in the HR office you now see the special ability of the selected character: what it does and how long it takes to recharge, with everything you have booked. ([#210](https://github.com/enr-beck/cubicle-survivors/pull/210))

## [0.1.203] - 2026-12-31 18:28 UTC - Seminars for every character
<!-- highlight -->
<!-- pictures: icon undo, icon samplecase -->

### Added
- Every character can attend three seminars that improve their special ability, for example a copy of the developer that lures enemies. They cost €500, €1,500 and €3,000, the last one needs a win with the character. You find them in the HR office under “Team”, and they don't count in the daily shift. ([#207](https://github.com/enr-beck/cubicle-survivors/pull/207))
- The cards of the characters show how many seminars they have completed. ([#207](https://github.com/enr-beck/cubicle-survivors/pull/207))

## [0.1.202] - 2026-12-31 18:20 UTC - State of the leaderboard on the page of the run

### Changed
- The page of a run that checks the leaderboard on GitHub shows its state, its version and the age of the last backup (for development). ([#209](https://github.com/enr-beck/cubicle-survivors/pull/209))

## [0.1.201] - 2026-12-31 17:19 UTC - Test results on the page of the run

### Changed
- The page of a run on GitHub shows the results of the browser tests, with the errors of failed ones, and links what was published. The nightly run does the same for its browsers (for development). ([#208](https://github.com/enr-beck/cubicle-survivors/pull/208))

## [0.1.200] - 2026-12-31 16:24 UTC - The materials trader

### Added
- A trader in the HR office sells materials for your weapon tiers, but only what you have already found once, and no golden stamps. The first piece costs €200 to €500, depending on the floor. Every piece doubles the price of that material, every shift of at least three minutes halves it again. ([#206](https://github.com/enr-beck/cubicle-survivors/pull/206))

## [0.1.199] - 2026-12-31 15:19 UTC - Stress in the boss marathon

### Added
- The boss marathon has ten stress levels of its own. Each brings 20% more damage and 10% more pay, and from level 8 on, bosses send out dismissals. Your first complete marathon unlocks level 1. ([#205](https://github.com/enr-beck/cubicle-survivors/pull/205))
- The best marathon is remembered for every stress level. ([#205](https://github.com/enr-beck/cubicle-survivors/pull/205))

### Changed
- The boss marathon pays a third less, because with twenty-nine bosses a win had come to bring about twice as much as intended. ([#205](https://github.com/enr-beck/cubicle-survivors/pull/205))

## [0.1.198] - 2026-12-31 15:04 UTC - Higher prices in the office shop

### Changed
- All upgrades in the office shop cost more, €74,000 instead of €29,500 in total, and all prices are round numbers. Pay grows quickly on higher floors and with stress, so everything was bought too soon. What you already have stays yours. ([#204](https://github.com/enr-beck/cubicle-survivors/pull/204))

## [0.1.197] - 2026-12-31 03:05 UTC - Nightly run leaves room for others

### Changed
- The nightly run does at most five measurements at the same time, so checks in other repositories wait less (for development). ([#186](https://github.com/enr-beck/cubicle-survivors/pull/186))

## [0.1.196] - 2026-12-31 02:30 UTC - The logo on the start screen

### Changed
- The start screen shows the logo of Soft Cap Games, the studio behind the game. On screens with little room it stays away. ([#203](https://github.com/enr-beck/cubicle-survivors/pull/203))

## [0.1.195] - 2026-12-31 00:48 UTC - Icons for small bonuses

### Added
- The small bonuses without a limit, such as Gold Star and Energy Bar, now have icons during the run, when picking and when pausing. The number shows how often you picked each one, and the explanation names its total effect. ([#197](https://github.com/enr-beck/cubicle-survivors/pull/197))

## [0.1.194] - 2026-12-31 00:38 UTC - Harder floors to match the special abilities

### Changed
- Now that everyone has a special ability, five floors are a bit harder, as they had become too easy: enemies deal about 3 to 10% more damage in the canteen, the mail room, the archive and on the executive floor, and have 8% more health in the server room. ([#202](https://github.com/enr-beck/cubicle-survivors/pull/202))
- The bot that measures the difficulty uses the special abilities (for development). ([#202](https://github.com/enr-beck/cubicle-survivors/pull/202))

## [0.1.193] - 2026-12-31 00:36 UTC - Stress shows on the start screen

### Changed
- The picture of your character on the start screen now also shows the highest stress level won with them: the office behind them gets worse, and a stamp shows the level, as on the cards in the HR office. ([#198](https://github.com/enr-beck/cubicle-survivors/pull/198))

## [0.1.192] - 2026-12-30 23:49 UTC - A special ability for everyone
<!-- highlight -->
<!-- pictures: icon eraser, icon vine -->

### Added
- The other 14 characters now have a special ability too, so everyone has one: E, X on a controller or the upper round button on a phone. The department head makes the enemies go for each other, the gardener has vines hold them, the graphic designer erases everyone ahead, and the sales rep gets a random other weapon for 10 seconds. ([#201](https://github.com/enr-beck/cubicle-survivors/pull/201))
- The HR office explains the ability of every character on their card. ([#201](https://github.com/enr-beck/cubicle-survivors/pull/201))

## [0.1.191] - 2026-12-30 23:22 UTC - Every weapon variant looks different

<!-- pictures: icon cactus, icon giantduck -->

### Changed
- All 40 weapon variants from the workshop now have a drawing of their own instead of a recoloured original: the Cactus is a cactus, the Ducklings are fluffy and the Headlamp sits on the forehead. You see it in the HR office, on the cards and during the run. ([#199](https://github.com/enr-beck/cubicle-survivors/pull/199))
- Many variants also have shots of their own, for example stars from the Single-Hole Punch, darts with a ball from the Bouncy Blaster and a dark puddle with crema for the Ristretto. ([#199](https://github.com/enr-beck/cubicle-survivors/pull/199))

## [0.1.190] - 2026-12-30 22:52 UTC - Name of the game at the website

### Changed
- The run that updates softcapgames.com shows in its title that this game started it (for development). ([#200](https://github.com/enr-beck/cubicle-survivors/pull/200))

## [0.1.189] - 2026-12-30 22:10 UTC - Wider settings on desktops

### Changed
- On wide screens the settings are shown in two columns, so everything fits without scrolling. “Screen shake” and “Character quips” are now directly below the language. ([#196](https://github.com/enr-beck/cubicle-survivors/pull/196))

## [0.1.188] - 2026-12-30 21:44 UTC - The characters have something to say

### Added
- Now and then the characters make a remark in a speech bubble: when a boss appears or is defeated, a weapon is promoted, their health runs low or they find cake, and always after a win. All 20 have their own lines, three for each occasion. ([#195](https://github.com/enr-beck/cubicle-survivors/pull/195))
- “Character quips” in the settings switches the remarks off. ([#195](https://github.com/enr-beck/cubicle-survivors/pull/195))

## [0.1.187] - 2026-12-30 21:36 UTC - Damage in millions

### Changed
- From one million on, the damage of the weapons at the end of a run is shown in millions, for example 3.3M instead of 3275k. ([#194](https://github.com/enr-beck/cubicle-survivors/pull/194))

### Fixed
- Large damage numbers at the end of a run no longer break into two lines. ([#194](https://github.com/enr-beck/cubicle-survivors/pull/194))

## [0.1.186] - 2026-12-30 21:33 UTC - Faster checks

### Changed
- The browser tests run faster and check the same as before: less waiting, less drawing and three at a time (for development). ([#193](https://github.com/enr-beck/cubicle-survivors/pull/193))
- The pictures for softcapgames.com are taken while the tests run, not after them (for development). ([#193](https://github.com/enr-beck/cubicle-survivors/pull/193))

## [0.1.185] - 2026-12-30 21:20 UTC - The retiree and the typewriter
<!-- highlight -->
<!-- pictures: character retiree, icon typewriter -->

### Added
- The retiree is the twentieth character: 15% slower than the others, but with 25% more experience. Their typewriter stands on the floor and shoots letters at nearby enemies by itself, and at the end of each line the carriage shoves everyone around it away. ([#191](https://github.com/enr-beck/cubicle-survivors/pull/191))
- Promoted, the typewriter becomes the teleprinter. It never pauses and spits out a long strip of paper that slows enemies down. ([#191](https://github.com/enr-beck/cubicle-survivors/pull/191))
- The retiree's special ability is “The good old days”: all enemies except bosses walk backwards for 5 seconds. ([#191](https://github.com/enr-beck/cubicle-survivors/pull/191))
- New gear: Correction Fluid deals more damage to enemies below half health. In the workshop there are two variants, the Portable Typewriter and the Golf Ball Typewriter. ([#191](https://github.com/enr-beck/cubicle-survivors/pull/191))

### Changed
- The first golden stamp now brings the typewriter instead of €300. ([#191](https://github.com/enr-beck/cubicle-survivors/pull/191))

## [0.1.184] - 2026-12-30 21:04 UTC - Link to the website deployment in CI

### Changed
- The summary of a CI run on `main` links to the run it started for softcapgames.com (for development). ([#190](https://github.com/enr-beck/cubicle-survivors/pull/190))

## [0.1.183] - 2026-12-30 20:54 UTC - No browser menu on right click

### Changed
- A right click in the game, or a long press on the phone, no longer opens the menu of the browser. It still opens in text fields, for pasting and copying. ([#192](https://github.com/enr-beck/cubicle-survivors/pull/192))

## [0.1.182] - 2026-12-30 20:33 UTC - Pictures on the arrows

### Changed
- Every arrow at the edge of the picture now shows a small picture of what it points to, not only those to bosses: birthday cake, thieves, find spots and fast enemies. ([#188](https://github.com/enr-beck/cubicle-survivors/pull/188))

### Fixed
- Arrows at the edge of the picture, for example to the birthday cake or a boss, no longer get behind the door sign at the bottom, messages, weapons or the round buttons. ([#188](https://github.com/enr-beck/cubicle-survivors/pull/188))

## [0.1.181] - 2026-12-30 20:24 UTC - The work week
<!-- highlight -->
<!-- pictures: icon timeclock -->

### Added
- Work week: five short days in a row, from Monday to Friday. You keep your weapons, level and health, and every day ends with a boss. ([#184](https://github.com/enr-beck/cubicle-survivors/pull/184))
- After each day you choose the floor for the next one. You see which boss is waiting there and how much more it pays. Every floor comes once before one comes again. ([#184](https://github.com/enr-beck/cubicle-survivors/pull/184))
- The new mode is on the start screen and opens with a win in the server room. Surviving a whole week brings an achievement. ([#184](https://github.com/enr-beck/cubicle-survivors/pull/184))

## [0.1.180] - 2026-12-30 20:17 UTC - Special abilities for five characters
<!-- highlight -->
<!-- pictures: character developer, character receptionist -->

### Added
- Five characters have a special ability on a button of its own: E, X on a controller or the upper round button on a phone. After that it recharges for 40 to 60 seconds. ([#185](https://github.com/enr-beck/cubicle-survivors/pull/185))
- The office clerk takes no damage for 5 seconds, the barista spills coffee all around, and the janitor locks the doors so that no new enemies come in. ([#185](https://github.com/enr-beck/cubicle-survivors/pull/185))
- The developer goes back to where they were 4 seconds ago, with the health they had. The receptionist lures enemies into a waiting area. ([#185](https://github.com/enr-beck/cubicle-survivors/pull/185))
- The simulation can measure abilities with `--ability on`, and the nightly run uses them (for development). ([#185](https://github.com/enr-beck/cubicle-survivors/pull/185))

## [0.1.179] - 2026-12-30 20:13 UTC - Nightly run only at night

### Changed
- The nightly run no longer starts for pull requests that change it, only at night or by hand (for development). ([#189](https://github.com/enr-beck/cubicle-survivors/pull/189))

## [0.1.178] - 2026-12-30 19:38 UTC - Achievement for the calls of the boss

### Added
- “Yes, boss!” for accepting all three calls from the boss in one run and surviving the workday. The requests themselves may go wrong. ([#181](https://github.com/enr-beck/cubicle-survivors/pull/181))

## [0.1.177] - 2026-12-30 18:05 UTC - Reminder of the website texts

### Added
- Pull requests with something new for players are checked for whether someone has thought of the texts on softcapgames.com (for development). ([#183](https://github.com/enr-beck/cubicle-survivors/pull/183))

### Fixed
- The description of the first picture on softcapgames.com no longer names a boss that may not be in it (for development). ([#183](https://github.com/enr-beck/cubicle-survivors/pull/183))

## [0.1.176] - 2026-12-30 17:50 UTC - Website updated after publishing

### Changed
- softcapgames.com fetches the page about the game right after a new version is published, instead of only at night (for development). ([#182](https://github.com/enr-beck/cubicle-survivors/pull/182))

## [0.1.175] - 2026-12-30 16:00 UTC - The boss is calling
<!-- highlight -->
<!-- pictures: boss manager -->

### Added
- Up to three times a day the phone rings and the boss wants something from you, such as a minute with twice as many enemies. You decide whether to accept it for a reward. ([#180](https://github.com/enr-beck/cubicle-survivors/pull/180))
- There are six requests, among them half a minute without a hit, a tough client with a golden rim, and a minute without the dodge roll. They bring an extra sticky note, full health, more pay, or reshuffles and a dismissal. ([#180](https://github.com/enr-beck/cubicle-survivors/pull/180))
- Refusing costs nothing, and there are no calls in the boss marathon. In the daily shift, the boss calls everyone about the same things. ([#180](https://github.com/enr-beck/cubicle-survivors/pull/180))

## [0.1.174] - 2026-12-30 00:35 UTC - Achievements for high values

### Added
- Seven achievements for getting a value high enough in one run: speed, damage, critical hits, health, healing, pickup range and the recharge time of your weapons. They count right away, even if you lose afterwards. ([#178](https://github.com/enr-beck/cubicle-survivors/pull/178))
- “Jack of all trades” needs three of them in the same run and brings the title “Can do it all”. ([#178](https://github.com/enr-beck/cubicle-survivors/pull/178))

## [0.1.173] - 2026-12-30 00:22 UTC - Four more endless bonuses

### Added
- Once your weapons and gear are full, four more small bonuses without a limit can turn up: Energy Bar for faster weapons, Four-Leaf Clover for critical hits, Fresh Air for healing and Top Priority for damage to bosses. ([#179](https://github.com/enr-beck/cubicle-survivors/pull/179))

## [0.1.172] - 2026-12-30 00:02 UTC - New sticky notes for levelling up

### Added
- Five boxes on each note show the level of the weapon or gear, and a red tick shows what the note adds. ([#177](https://github.com/enr-beck/cubicle-survivors/pull/177))
- New things have a stamp, promotions a golden frame and a rosette. ([#177](https://github.com/enr-beck/cubicle-survivors/pull/177))

### Changed
- The notes when levelling up look like real paper, with tape, a folded corner and bigger pictures. ([#177](https://github.com/enr-beck/cubicle-survivors/pull/177))
- Their colour now means something: weapons are yellow, gear is mint, and every small bonus has a colour of its own. ([#177](https://github.com/enr-beck/cubicle-survivors/pull/177))

## [0.1.171] - 2026-12-29 23:17 UTC - Stress leaves its mark

### Added
- The portraits show the highest stress level you have won with a character: from level 5 on they sweat, at level 10 they have lost it completely. ([#176](https://github.com/enr-beck/cubicle-survivors/pull/176))
- In the HR office, the background gets worse with every second level too, from sticky notes to flames, and a stamp in bronze, silver or gold shows the level. ([#176](https://github.com/enr-beck/cubicle-survivors/pull/176))

### Changed
- The pictures of the characters in the HR office are bigger. ([#176](https://github.com/enr-beck/cubicle-survivors/pull/176))

## [0.1.170] - 2026-12-29 22:58 UTC - Progress on the cards

### Added
- In the HR office, the card of each character shows what you have achieved with them: the highest stress level won, the workdays survived and the tier of their weapon. ([#175](https://github.com/enr-beck/cubicle-survivors/pull/175))
- The cards of the floors show how far you have unlocked stress there. ([#175](https://github.com/enr-beck/cubicle-survivors/pull/175))

## [0.1.169] - 2026-12-29 20:06 UTC - A page on softcapgames.com

### Added
- Texts, pictures and highlights for the page about the game on softcapgames.com are published with the game (for development). ([#174](https://github.com/enr-beck/cubicle-survivors/pull/174))

## [0.1.168] - 2026-12-29 19:02 UTC - Take your save along

### Added
- “Take your save along” in the settings turns your career, your settings and your name on the leaderboard into a code for another device. On iPhone and iPad, that also brings them from Safari into the app on the home screen. ([#173](https://github.com/enr-beck/cubicle-survivors/pull/173))

## [0.1.167] - 2026-12-29 17:57 UTC - The office is moving

### Changed
- The game is moving to cubicle-survivors.softcapgames.com. The old address will take you there, along with your career, your settings and your name on the leaderboard. ([#172](https://github.com/enr-beck/cubicle-survivors/pull/172))
- The privacy notice names the new server. ([#172](https://github.com/enr-beck/cubicle-survivors/pull/172))
- The checked build can also be published on the server, and the nightly run opens the game where it is published (for development). ([#172](https://github.com/enr-beck/cubicle-survivors/pull/172))

## [0.1.166] - 2026-12-29 17:13 UTC - Buttons as on a controller

### Changed
- The buttons on the cap in the intro of Soft Cap Games are now arranged as on common controllers: yellow at the top, red on the right, green at the bottom, blue on the left. ([#171](https://github.com/enr-beck/cubicle-survivors/pull/171))

## [0.1.165] - 2026-12-29 17:03 UTC - Full health in a check

### Fixed
- The check of the pen at the highest tier now really refills the player's health instead of clearing it (for development). ([#170](https://github.com/enr-beck/cubicle-survivors/pull/170))

## [0.1.164] - 2026-12-29 05:15 UTC - Fairer archive and server room

### Changed
- Enemies in the server room can take 8% less, those in the archive 10% less. ([#169](https://github.com/enr-beck/cubicle-survivors/pull/169))
- The dismissals that bosses send out from stress 8 on deal less damage. ([#169](https://github.com/enr-beck/cubicle-survivors/pull/169))

### Fixed
- From stress 4 on, the walls of two rolling shelves no longer come at the same time, nor together with the bars and the deadline of the data protection officer. There was often no way out. ([#169](https://github.com/enr-beck/cubicle-survivors/pull/169))

## [0.1.163] - 2026-12-29 00:53 UTC - Even stress levels up to 10

### Added
- Stress levels 9 and 10. Level 10 brings twice as many waves of enemies. ([#160](https://github.com/enr-beck/cubicle-survivors/pull/160))

### Changed
- Every stress level now raises the same values by the same amount, on every floor: enemies deal 20% more damage and all but bosses can take 10% more. ([#160](https://github.com/enr-beck/cubicle-survivors/pull/160))
- Only four levels bring something special as well: two bosses at once (4), elite enemies (6), dismissals in every direction (8) and more waves (10). ([#160](https://github.com/enr-beck/cubicle-survivors/pull/160))
- Stress no longer reduces healing or slows down the dodge roll. ([#160](https://github.com/enr-beck/cubicle-survivors/pull/160))
- The nightly run also measures stress 10 (for development). ([#160](https://github.com/enr-beck/cubicle-survivors/pull/160))

## [0.1.162] - 2026-12-29 00:29 UTC - New cap in the intro

### Changed
- The mascot in the intro of Soft Cap Games now wears a cap with controller buttons. ([#162](https://github.com/enr-beck/cubicle-survivors/pull/162))

## [0.1.161] - 2026-12-29 00:09 UTC - Intro of Soft Cap Games

### Added
- The animated logo of Soft Cap Games appears before the start screen for about three seconds, once per visit. Any key, click, tap or controller button skips it. ([#161](https://github.com/enr-beck/cubicle-survivors/pull/161))

## [0.1.160] - 2026-12-28 20:37 UTC - Steadier browser test

### Fixed
- The browser tests no longer fail now and then because a message slides across the times of the bosses while it appears (for development). ([#159](https://github.com/enr-beck/cubicle-survivors/pull/159))

## [0.1.159] - 2026-12-28 19:22 UTC - Font licenses

### Added
- The build contains the license text and copyright notices of the fonts in `licenses/fonts.txt` (for development). ([#158](https://github.com/enr-beck/cubicle-survivors/pull/158))
- The README says that all rights to the game are reserved (for development). ([#158](https://github.com/enr-beck/cubicle-survivors/pull/158))

## [0.1.158] - 2026-12-27 09:18 UTC - Fairer stress levels

### Changed
- “Pressure from above” and “One of those days” now raise the damage by a different amount on every floor. Stress 8 is no longer almost impossible on the upper floors, but harder in the open-plan office. ([#157](https://github.com/enr-beck/cubicle-survivors/pull/157))
- “Final warning” raises the damage by 10 instead of 20%. ([#157](https://github.com/enr-beck/cubicle-survivors/pull/157))
- Normal enemies in the open-plan office can take a little more. ([#157](https://github.com/enr-beck/cubicle-survivors/pull/157))
- The nightly run also compares stress 5 and 8 with targets (for development). ([#157](https://github.com/enr-beck/cubicle-survivors/pull/157))

## [0.1.157] - 2026-12-27 08:16 UTC - Stricter performance targets

### Changed
- “Travel light” now also limits gear: at most 2 weapons, and choose gear at most 4 times. On Casual Friday it stays at one weapon with any gear. ([#156](https://github.com/enr-beck/cubicle-survivors/pull/156))
- “Budget cuts” lets you choose gear only once, so a higher level counts too. ([#156](https://github.com/enr-beck/cubicle-survivors/pull/156))
- “Stay healthy” needs 75 instead of 70% health, and “Out on time” ends at 17:30 instead of 17:45. ([#156](https://github.com/enr-beck/cubicle-survivors/pull/156))

## [0.1.156] - 2026-12-27 07:31 UTC - Critical damage

### Added
- Critical damage is now a value of its own. A critical hit still deals twice the damage, but you can raise that. The value is in the pause menu and among your bonuses. ([#155](https://github.com/enr-beck/cubicle-survivors/pull/155))
- “Added emphasis”, a new upgrade in the office shop: 2% more critical damage per level, up to 20%. ([#155](https://github.com/enr-beck/cubicle-survivors/pull/155))

### Changed
- At level 5 the highlighter also gives 25% more critical damage. ([#155](https://github.com/enr-beck/cubicle-survivors/pull/155))
- The project manager has 25% more critical damage, but only 4 instead of 8% more chance of critical hits. ([#155](https://github.com/enr-beck/cubicle-survivors/pull/155))

## [0.1.155] - 2026-12-27 07:21 UTC - Five new status effects
<!-- pictures: icon mop, icon pen -->

### Added
- Five new status effects, so that every weapon now causes one or deals 25% more damage because of one. The cards when levelling up name the matching weapons. ([#154](https://github.com/enr-beck/cubicle-survivors/pull/154))
- Wet: whoever the Mop hits slides twice as far when pushed. The Fan deals more damage to them. ([#154](https://github.com/enr-beck/cubicle-survivors/pull/154))
- Stunned: whoever a bursting Desk Bell hits stands still for half a second. The Briefcase deals more damage to them. ([#154](https://github.com/enr-beck/cubicle-survivors/pull/154))
- Marked: whoever steps into the paint of the Graphics Pen takes more critical hits. The Foam Blaster deals more damage to them. ([#154](https://github.com/enr-beck/cubicle-survivors/pull/154))
- Drowsy: whoever the Syringe hits hurts you 30% less. The Rubber Duck deals more damage to them. ([#154](https://github.com/enr-beck/cubicle-survivors/pull/154))

### Changed
- Coffee Mugs deal more damage to enemies dazzled by the Flashlight. ([#154](https://github.com/enr-beck/cubicle-survivors/pull/154))
- Bosses take the extra damage and the critical hits too, but are neither stunned nor weakened. ([#154](https://github.com/enr-beck/cubicle-survivors/pull/154))

## [0.1.154] - 2026-12-27 07:19 UTC - Stress at a glance

### Added
- After your first win, the start screen has a bar for the stress level: change it with minus and plus, by mouse, touch, keyboard or controller. It shows the newest drawback, the extra pay and how many levels are open on this floor. Tap the middle for all levels in the HR office. ([#153](https://github.com/enr-beck/cubicle-survivors/pull/153))

### Changed
- On phones, the introduction on the start screen makes room for this bar. ([#153](https://github.com/enr-beck/cubicle-survivors/pull/153))

## [0.1.153] - 2026-12-27 07:15 UTC - Names of mementos stay

### Fixed
- The name of a memento no longer disappears right away when the start screen is still scrolling. ([#152](https://github.com/enr-beck/cubicle-survivors/pull/152))

## [0.1.152] - 2026-12-27 07:04 UTC - Casual Friday and open day
<!-- highlight -->

### Added
- Two new workdays that come with achievements. “Work to rule” unlocks Casual Friday, with only two weapons and 25% more pay. ([#151](https://github.com/enr-beck/cubicle-survivors/pull/151))
- “Nepotism” unlocks the open day, with twice as many enemies and 40% more pay. ([#151](https://github.com/enr-beck/cubicle-survivors/pull/151))

### Changed
- The two achievements give half as much money. If you already have one of them, you can choose its workday right away. ([#151](https://github.com/enr-beck/cubicle-survivors/pull/151))

### Fixed
- The check for the office chair at the highest tier no longer fails now and then, when the chair flew into a corner and bounced off two edges at once. (for development) ([#151](https://github.com/enr-beck/cubicle-survivors/pull/151))

## [0.1.151] - 2026-12-27 06:52 UTC - A shopping cart and golden weapons
<!-- pictures: icon rollcart, icon rollflames -->

### Added
- Four seats for the dodge roll: an office stool for “Standing your ground”, an executive chair for “Time in lieu”, a shopping cart for “Target reached” and a swivel chair with flames for “Tinkerer”. Choose one in the HR office under Team. ([#150](https://github.com/enr-beck/cubicle-survivors/pull/150))
- “Masterpiece” turns your starting weapon to gold at tier 3, “Office armoury” its shots as well. It starts right away, and you can turn it off in the HR office. ([#150](https://github.com/enr-beck/cubicle-survivors/pull/150))

### Changed
- The six achievements that now bring one of these give half as much money. If you already have one of them, its reward is waiting in the HR office. ([#150](https://github.com/enr-beck/cubicle-survivors/pull/150))

## [0.1.150] - 2026-12-27 06:47 UTC - Better labels for mementos

### Changed
- Pointing at a memento on the start screen shows its name and achievement in the style of the game instead of the plain label of the browser. ([#149](https://github.com/enr-beck/cubicle-survivors/pull/149))

## [0.1.149] - 2026-12-27 06:39 UTC - Mementos and titles

### Added
- Mementos of twelve bosses, for example a crumpled page from the printer, a drinks can or a tow hook. They fill a shelf on the start screen one by one, on phones it is at the bottom. ([#148](https://github.com/enr-beck/cubicle-survivors/pull/148))
- Eight titles for your staff badge, for example “Fireproof” for “Smoke-free break” or “Minimalist”. Choose one in the HR office under Team, it then stands below your name. ([#148](https://github.com/enr-beck/cubicle-survivors/pull/148))

### Changed
- Sixteen of the twenty achievements that now bring one of these give about half as much money. If you already have one of them, you get its reward right away. ([#148](https://github.com/enr-beck/cubicle-survivors/pull/148))

## [0.1.148] - 2026-12-27 06:31 UTC - The flashlight says that it hurts

### Changed
- The description of the flashlight now says that it damages enemies and does not only dazzle them. The weapon itself stays the same. ([#147](https://github.com/enr-beck/cubicle-survivors/pull/147))

### Fixed
- The check for dazzled enemies no longer fails in about one run in twelve, when a critical hit defeated the enemy it looks at. (for development) ([#147](https://github.com/enr-beck/cubicle-survivors/pull/147))

## [0.1.147] - 2026-12-27 06:17 UTC - Harder floors again

### Changed
- Enemies and bosses deal more damage on every floor, and more enemies come. This makes up for the better cards when levelling up and the new weapons. ([#146](https://github.com/enr-beck/cubicle-survivors/pull/146))
- In the archive, normal enemies can take a little less. ([#146](https://github.com/enr-beck/cubicle-survivors/pull/146))

## [0.1.146] - 2026-12-27 06:07 UTC - Twelve new achievements
<!-- pictures: icon officeghost -->

### Added
- Four achievements for skill: defeat a final boss without a dodge roll, win with no more than 10 health, without promoting a weapon or without any gear. ([#145](https://github.com/enr-beck/cubicle-survivors/pull/145))
- Five long-term goals: win with stress 5 and with stress 8, promote every weapon, defeat everyone in the enemy overview, and win with both workshop variants of a starting weapon. ([#145](https://github.com/enr-beck/cubicle-survivors/pull/145))
- Three on the side: play the daily shift on seven days, hit a performance target with the highest stake, and hold out for five hours of overtime. ([#145](https://github.com/enr-beck/cubicle-survivors/pull/145))
- The hardest three also bring something to show off: flaming hair for “Burnout? Never heard of it”, the mortarboard for “Impressive résumé” and the office ghost as a companion for “Met everyone”. ([#145](https://github.com/enr-beck/cubicle-survivors/pull/145))
- The list of achievements shows how far you are with weapons, enemies and daily shifts. Enemies you have already defeated count, promotions and daily shifts count from now on. ([#145](https://github.com/enr-beck/cubicle-survivors/pull/145))

## [0.1.145] - 2026-12-27 06:01 UTC - Trophies and an office cat
<!-- pictures: icon sittingcat, icon walkingplant -->

### Added
- Trophies of bosses as outfits: moth wings, hard hat, cable scarf, golf cap and the parking attendant's cap. They are not for sale, you only get them with the achievement of the boss. ([#144](https://github.com/enr-beck/cubicle-survivors/pull/144))
- Four floor coverings for difficult tasks: confetti floor, canteen tiles, asphalt and red carpet. ([#144](https://github.com/enr-beck/cubicle-survivors/pull/144))
- Companions that follow you around and do nothing else: the office cat for “Company outing” and a potted plant on legs for “Green thumb”. Choose one in the HR office under Team. ([#144](https://github.com/enr-beck/cubicle-survivors/pull/144))

### Changed
- The eleven achievements that now unlock one of these bring about half as much money. If you already have one of them, you get its reward right away. ([#144](https://github.com/enr-beck/cubicle-survivors/pull/144))

## [0.1.144] - 2026-12-27 05:45 UTC - Seven new shop upgrades
<!-- pictures: icon penny, icon requisition -->

### Added
- Six new upgrades in the shop make your weapons better at things money could not buy before: critical hits, damage to bosses, effect duration, knockback, area reach and recharge time. ([#143](https://github.com/enr-beck/cubicle-survivors/pull/143))
- The requisition slip, also in the shop: the 12:00 boss leaves up to two more pieces of material. ([#143](https://github.com/enr-beck/cubicle-survivors/pull/143))

### Changed
- The pause screen shows recharge time and area reach with one decimal place. ([#143](https://github.com/enr-beck/cubicle-survivors/pull/143))

## [0.1.143] - 2026-12-27 05:42 UTC - Characters in the order of unlocking

### Changed
- HR office: the characters now appear in the order in which you roughly get their weapons, floor by floor, in the statistics too. How you unlock them stays the same. ([#141](https://github.com/enr-beck/cubicle-survivors/pull/141))

## [0.1.142] - 2026-12-27 05:37 UTC - Consultants and tow truck
<!-- pictures: boss consultancy, boss wrecker -->

### Added
- Executive floor: the management consultants now take turns with the paper shredder at 12:00. At half health they split into two who heal each other, until you run through the line between them. ([#142](https://github.com/enr-beck/cubicle-survivors/pull/142))
- Car park: the tow truck now takes turns with the pay station at 12:00. It throws its hook and drags you in, a dodge roll sets you free. Behind pillars and parked cars it cannot reach you. ([#142](https://github.com/enr-beck/cubicle-survivors/pull/142))
- Two achievements: “Contract terminated” and “Off the hook” bring €225 and €250. ([#142](https://github.com/enr-beck/cubicle-survivors/pull/142))

### Changed
- Boss marathon: with the two new ones, twenty-nine bosses are waiting now. ([#142](https://github.com/enr-beck/cubicle-survivors/pull/142))

## [0.1.141] - 2026-12-27 05:33 UTC - Company doctor and security guard
<!-- highlight -->
<!-- pictures: character doctor, character guard -->

### Added
- Company doctor: a new character with the Syringe, which hits the nearest enemies and heals you a little. Promoted, it becomes the Jet Injector, whose vaccine splashes onto the neighbours. You unlock the weapon by defeating the queue in the canteen. ([#136](https://github.com/enr-beck/cubicle-survivors/pull/136))
- Security guard: a new character with the Flashlight, which shines the way you walk. Dazzled enemies are slower and attack less often. Promoted, it becomes the Floodlight and also shines behind you. You unlock the weapon by defeating the guard dog in the mail room. ([#136](https://github.com/enr-beck/cubicle-survivors/pull/136))
- Two new pieces of gear: the First Aid Kit heals more with every new level, the Security Camera brings more damage to unhurt enemies. ([#136](https://github.com/enr-beck/cubicle-survivors/pull/136))
- Workshop variants for both weapons: Insulin Pen and Horse Syringe, Headlamp and Long Torch. With tier 3 every sixth throw of the syringe is a booster, and every eighth hit of the flashlight is the high beam. ([#136](https://github.com/enr-beck/cubicle-survivors/pull/136))

### Changed
- “Next, please” and “Good dog” now bring the new weapons instead of €175 and €200. ([#136](https://github.com/enr-beck/cubicle-survivors/pull/136))

### Fixed
- Long names no longer stick out of the level-up cards on narrow phones. ([#136](https://github.com/enr-beck/cubicle-survivors/pull/136))

## [0.1.140] - 2026-12-27 05:29 UTC - More of the floor on phones

### Changed
- Phones: hints are a narrow strip at the top and no longer cover the middle of the picture. ([#140](https://github.com/enr-beck/cubicle-survivors/pull/140))
- Phones: health, clock, the bar with the bosses, weapons and gear take up less room. In landscape everything at the top fits in one row. ([#140](https://github.com/enr-beck/cubicle-survivors/pull/140))
- Phones: you now switch the sound on and off in the pause menu. ([#140](https://github.com/enr-beck/cubicle-survivors/pull/140))

## [0.1.139] - 2026-12-27 05:26 UTC - Long titles on phones

### Fixed
- “What's new?”: long titles no longer run into the pictures next to them on narrow phones. ([#139](https://github.com/enr-beck/cubicle-survivors/pull/139))

## [0.1.138] - 2026-12-27 05:17 UTC - Packing list for your weapons

### Added
- Packing list: leave up to three weapons at home before a workday, and they won't be offered to you. You find it in the HR office under “Workday”, as soon as you have unlocked seven weapons. It does not apply in the daily shift. ([#138](https://github.com/enr-beck/cubicle-survivors/pull/138))
- Simulation: `--leave pen,bell,mop` leaves weapons at home. (for development) ([#138](https://github.com/enr-beck/cubicle-survivors/pull/138))

## [0.1.137] - 2026-12-27 05:13 UTC - Appraisal and giant moth
<!-- pictures: boss appraisal, boss moth -->

### Added
- Open-plan office: the appraisal now takes turns with the meeting at 15:00. It asks questions, and you have to run to the field with the right answer in time. That leaves it speechless. ([#137](https://github.com/enr-beck/cubicle-survivors/pull/137))
- Archive: the giant moth now takes turns with the rolling shelf at 12:00. It eats the light until you only see its eyes, and swoops down on you from the dark. ([#137](https://github.com/enr-beck/cubicle-survivors/pull/137))
- Two achievements: “Exceeds expectations” and “Lights back on” bring €125 and €200. ([#137](https://github.com/enr-beck/cubicle-survivors/pull/137))
- Simulation: `--boss appraisal` and the like bring just this one of the bosses that take turns. (for development) ([#137](https://github.com/enr-beck/cubicle-survivors/pull/137))

### Changed
- Boss marathon: with the two new ones, twenty-seven bosses are waiting now. ([#137](https://github.com/enr-beck/cubicle-survivors/pull/137))
- Bosses that take turns now do so per pair instead of per floor. Whose turn it is starts over once. ([#137](https://github.com/enr-beck/cubicle-survivors/pull/137))

## [0.1.136] - 2026-12-27 05:06 UTC - Lost experience and nightly checks

### Added
- A nightly run on GitHub: the bot plays every character on every floor at every stress level, the difficulty of all floors is compared with the targets, the browser tests also run in Firefox and WebKit, and the published game is opened (for development). ([#131](https://github.com/enr-beck/cubicle-survivors/pull/131))

### Fixed
- With very many paper clips on the floor, some experience was lost. ([#131](https://github.com/enr-beck/cubicle-survivors/pull/131))

## [0.1.135] - 2026-12-27 04:53 UTC - Better cards when levelling up

### Changed
- When you level up, one of the cards now always improves something you already carry, as long as that is possible. ([#133](https://github.com/enr-beck/cubicle-survivors/pull/133))
- Gear that promotes one of your weapons is offered about three times as often as other new gear. ([#133](https://github.com/enr-beck/cubicle-survivors/pull/133))

## [0.1.134] - 2026-12-27 04:51 UTC - New weapons on the upper floors

### Changed
- The briefcase now comes with the win in the archive, the graphics pen with the win on the executive floor. Whoever hasn't won there yet has to unlock them again. ([#135](https://github.com/enr-beck/cubicle-survivors/pull/135))
- Sticky notes: “Fully equipped” only counts after your first win against the boss. ([#135](https://github.com/enr-beck/cubicle-survivors/pull/135))
- “Clean bill of health” now brings €200 and the win in the canteen €300. The wins in the archive and on the executive floor bring the weapon instead of money. ([#135](https://github.com/enr-beck/cubicle-survivors/pull/135))

## [0.1.133] - 2026-12-27 04:31 UTC - Three new bosses at noon
<!-- pictures: boss tangle, boss forklift -->

### Added
- Server room: the cable tangle now takes turns with the server cabinet at 12:00. Its arms lash out across the floor and tie you up, a dodge roll sets you free. ([#130](https://github.com/enr-beck/cubicle-survivors/pull/130))
- Canteen: the vending machine now takes turns with the dishwasher. It sends cans bouncing across the room and topples over on you. ([#130](https://github.com/enr-beck/cubicle-survivors/pull/130))
- Mail room: the forklift now takes turns with the pneumatic tube. It blocks your way with crates and then charges through them. ([#130](https://github.com/enr-beck/cubicle-survivors/pull/130))
- Three achievements: “Untangled”, “Deposit returned” and “Forklift licence” bring €125, €150 and €175. ([#130](https://github.com/enr-beck/cubicle-survivors/pull/130))
- Simulation: `--boss first` or `--boss second` always brings the same one of two bosses that take turns. (for development) ([#130](https://github.com/enr-beck/cubicle-survivors/pull/130))

### Changed
- Boss marathon: with the three new ones, twenty-five bosses are waiting now. ([#130](https://github.com/enr-beck/cubicle-survivors/pull/130))
- Bosses that take turns do so separately on each floor. Whose turn it is starts over once. ([#130](https://github.com/enr-beck/cubicle-survivors/pull/130))

## [0.1.132] - 2026-12-27 04:26 UTC - A clearer “What's new?”

### Added
- “What's new?”: every version has a title and the time, big new things also show pictures. ([#134](https://github.com/enr-beck/cubicle-survivors/pull/134))
- The button “What's new?” counts the versions you haven't read yet, and the list highlights them. ([#134](https://github.com/enr-beck/cubicle-survivors/pull/134))

### Changed
- “What's new?” is easier to scan: grouped by day, ten versions per page, only the newest one open. Added, changed and fixed have a colour and an icon each. ([#134](https://github.com/enr-beck/cubicle-survivors/pull/134))

## [0.1.131] - 2026-12-27 04:15 UTC - Fairer material costs for weapon tiers

### Changed
- Tiers of the starting weapons: the first floor's material is now needed most and the last floor's least. Rubber band, potted plant, rubber duck, sticky notes and mop need other materials for it. ([#132](https://github.com/enr-beck/cubicle-survivors/pull/132))

## [0.1.130] - 2026-12-27 04:09 UTC - Stress levels 6 to 8

### Added
- Stress levels 6 to 8: elite enemies with a golden rim that drive others on and leave material behind, twice as many waves of enemies, and bosses that send out rings of dismissal letters. From stress 6 on, final bosses leave two golden stamps. ([#128](https://github.com/enr-beck/cubicle-survivors/pull/128))

## [0.1.129] - 2026-12-27 03:56 UTC - Wider view and arrows for fast enemies

### Added
- Red double arrows at the edge of the picture announce swivel chair racers, queue jumpers and swarms of emails before you can see them. ([#129](https://github.com/enr-beck/cubicle-survivors/pull/129))
- Camera setting with three sizes: Far, Medium and Close. ([#129](https://github.com/enr-beck/cubicle-survivors/pull/129))

### Changed
- On phones you see further to the narrow sides, about as far as on a desktop. The figures are a little smaller for it. The previous size is Medium in the camera setting. ([#129](https://github.com/enr-beck/cubicle-survivors/pull/129))
- The arrow to a boss shows its picture and is no longer covered by the displays. ([#129](https://github.com/enr-beck/cubicle-survivors/pull/129))

### Fixed
- The arrow no longer gives away which lantern is the archivist or where the pneumatic tube comes up. ([#129](https://github.com/enr-beck/cubicle-survivors/pull/129))

## [0.1.128] - 2026-12-27 03:52 UTC - Cleaner and receptionist
<!-- highlight -->
<!-- pictures: character cleaner, character receptionist -->

### Added
- Cleaner: a new character with the Mop, a melee weapon that wipes enemies away in a half circle. Promoted, it becomes the Floor Polisher, which goes all the way round and leaves a wet floor that slows enemies down. You unlock the weapon by defeating the dishwasher. ([#127](https://github.com/enr-beck/cubicle-survivors/pull/127))
- Receptionist: a new character with the Desk Bell, which lures enemies and then bursts. Promoted, it becomes the Reception Gong and strikes three times. She may dismiss one more offer per day. You unlock the weapon by winning in the mail room. ([#127](https://github.com/enr-beck/cubicle-survivors/pull/127))
- Two new pieces of gear: the Wet Floor Sign slows down enemies near you, the Visitor Badge protects you for longer after a hit. ([#127](https://github.com/enr-beck/cubicle-survivors/pull/127))
- Workshop variants for both weapons: Broom and Feather Duster, Cowbell and Bicycle Bell. With tier 3 every fourth swing of the mop goes all the way round, and the bells of every third throw burst once more. ([#127](https://github.com/enr-beck/cubicle-survivors/pull/127))

### Changed
- “Squeaky clean” and “Return to sender” now bring the new weapons instead of €150 and €350. ([#127](https://github.com/enr-beck/cubicle-survivors/pull/127))

## [0.1.127] - 2026-12-27 03:38 UTC - Developer and graphic designer
<!-- pictures: character developer, character designer -->

### Added
- Developer: a new character with the Rubber Duck, a companion that waddles to the enemies on its own and squeaks at them. Promoted, it becomes the Duck Squad with eight ducks. You unlock the weapon by defeating the hacker. ([#123](https://github.com/enr-beck/cubicle-survivors/pull/123))
- Graphic designer: a new character with the Graphics Pen, which leaves a sticky trail of paint as you walk. With its promotion, the Fill Tool, a closed loop fills up and hits everyone inside. You unlock the weapon by winning in the canteen. ([#123](https://github.com/enr-beck/cubicle-survivors/pull/123))
- Two pieces of gear: with the Energy Drink the dodge roll recharges sooner, with the Print Approval all weapons deal more damage to bosses. ([#123](https://github.com/enr-beck/cubicle-survivors/pull/123))
- Workshop: Ducklings and Giant Duck for the Rubber Duck, Fineliner and Broad Brush for the Graphics Pen. At tier 3, every fifth squeak reaches almost twice as far and every tenth hit of the trail deals triple damage. ([#123](https://github.com/enr-beck/cubicle-survivors/pull/123))

### Changed
- "Password changed" and "Clean plate" now unlock the two new weapons instead of bringing €150 and €300. ([#123](https://github.com/enr-beck/cubicle-survivors/pull/123))

## [0.1.126] - 2026-12-27 03:20 UTC - Finer weapons and gear

### Changed
- Weapons, gear and projectiles are drawn in more detail, from the seams of the office chair to the grooves of the foam blaster, and look as rounded as the figures. Flying projectiles have a small shadow on the floor. ([#126](https://github.com/enr-beck/cubicle-survivors/pull/126))

## [0.1.125] - 2026-12-27 03:19 UTC - Finer floor coverings

### Changed
- The floor coverings to buy are as finely drawn as the built-in floors: floorboards with grain and knots, polished tiles, blades of grass with clover and daisies, a play rug with houses, trees and zebra crossings, and a cinema carpet with confetti. ([#125](https://github.com/enr-beck/cubicle-survivors/pull/125))

## [0.1.124] - 2026-12-27 03:15 UTC - Weapon tier 3

### Added
- Tier 3 for every starting weapon, with an effect of its own: staples pin enemies down, the laser dazzles, defeated enemies leave small coffee puddles and ten more. It costs materials and three golden stamps, which final bosses leave behind from stress 3 on. ([#119](https://github.com/enr-beck/cubicle-survivors/pull/119))
- Six achievements for materials and weapon tiers. ([#119](https://github.com/enr-beck/cubicle-survivors/pull/119))

## [0.1.123] - 2026-12-27 03:10 UTC - Finer graphics on every floor

### Changed
- Finer graphics on every floor: figures and furniture look rounder and cast soft shadows in their own shape, the floors have more structure, from carpet pile to glazed tiles and veined marble, and soup, water and coffee have depth and shine. On large, sharp screens the floors are drawn twice as fine. "Effects: off" leaves out the cast shadows. ([#124](https://github.com/enr-beck/cubicle-survivors/pull/124))

## [0.1.122] - 2026-12-27 02:45 UTC - A big entrance for super weapons

### Added
- A weapon that gets promoted makes an entrance: it turns over next to the character, comes back as the super weapon on a golden seal and gets stamped, with a short slow motion and a fanfare. "Effects: low" leaves out the slow motion, "off" the whole entrance. ([#122](https://github.com/enr-beck/cubicle-survivors/pull/122))

## [0.1.121] - 2026-12-27 02:40 UTC - Daylight that follows the clock

### Added
- Daylight: the light on the floor follows the clock. In the morning the sun falls through the windows in long patches, at noon they are short and pale, in the afternoon they turn orange and move to the other side until it gets dark. The server room, archive and car park have no windows, there only the ceiling light changes. The patches of sun need “Effects: Full”. ([#121](https://github.com/enr-beck/cubicle-survivors/pull/121))

## [0.1.120] - 2026-12-27 02:26 UTC - Variants for all starting weapons

### Added
- Workshop: the other nine starting weapons have two variants each as well: Rolling Stool and Wing Chair, Urgent Email and Newsletter, Pointer Stick and Cross-Line Laser, Canning Ring and Hair Tie, Cactus and Ivy, Precision Blaster and Bouncy Blaster, Hard-Shell Case and Laptop Bag, Flip Chart Sheets and Page Flags, Handheld Fan and Wind Machine. ([#120](https://github.com/enr-beck/cubicle-survivors/pull/120))

## [0.1.119] - 2026-12-27 02:01 UTC - Encrypted leaderboard backups

### Changed
- Privacy notice: the backups of the leaderboard are also kept as encrypted copies on a computer of the operator, for 14 days. ([#115](https://github.com/enr-beck/cubicle-survivors/pull/115))

### Added
- Scripts for encrypted copies of the leaderboard's backups outside the server (for development). ([#115](https://github.com/enr-beck/cubicle-survivors/pull/115))

## [0.1.118] - 2026-12-27 02:00 UTC - Monitoring for the leaderboard

### Added
- Monitoring for the leaderboard: a scheduled workflow checks the service and its daily backup from outside, GitHub sends an email when something is wrong (for development). ([#114](https://github.com/enr-beck/cubicle-survivors/pull/114))

## [0.1.117] - 2026-12-27 01:59 UTC - New pictures in the README

### Changed
- The pictures in the README show the new displays during a run (for development). ([#118](https://github.com/enr-beck/cubicle-survivors/pull/118))

## [0.1.116] - 2026-12-27 01:54 UTC - Weapon tiers 1 and 2

### Added
- Weapon tiers: use your materials to strengthen a character's starting weapon in the HR office under “Team”. Tier 1 brings 15% more damage, tier 2 30% more damage and shorter pauses, for mugs a faster spin. It works with every variant from the workshop and in the boss marathon, but not in the daily shift. ([#117](https://github.com/enr-beck/cubicle-survivors/pull/117))

## [0.1.115] - 2026-12-27 01:52 UTC - A desk as the start screen

### Added
- The controls have a screen of their own with pictures of the keys, reachable from the start screen. ([#116](https://github.com/enr-beck/cubicle-survivors/pull/116))

### Changed
- The start screen is now a desk: character, workplace, workday and performance target lie on it as picture cards, with the open title picture above. Phones get a clipboard, and a layout of their own in landscape. ([#116](https://github.com/enr-beck/cubicle-survivors/pull/116))
- During a run a staff badge shows your portrait, health and level, experience grows along a ruler, and bosses and events have a door sign with a picture. ([#116](https://github.com/enr-beck/cubicle-survivors/pull/116))

## [0.1.114] - 2026-12-27 01:09 UTC - More reliable check of enemy numbers

### Fixed
- The check for the number of enemies per floor no longer fails by chance when a new enemy in the server room appears on a live cable (for development). ([#111](https://github.com/enr-beck/cubicle-survivors/pull/111))

## [0.1.113] - 2026-12-27 00:55 UTC - Leaderboard for the daily shift

### Added
- Shared leaderboard for the daily shift: choose a name and compare your best run of the day with everyone else. Taking part is voluntary, needs no account, and you can delete everything at any time. The start screen has a privacy notice and an imprint. ([#112](https://github.com/enr-beck/cubicle-survivors/pull/112))

## [0.1.112] - 2026-12-27 00:54 UTC - Promotion hints on every card

### Changed
- When levelling up, every piece of gear shows which weapon it promotes, and every weapon shows from the start which gear it needs. The hint is highlighted if you already carry the counterpart, otherwise it is paler. Anything you have not unlocked yet appears as “???”. ([#113](https://github.com/enr-beck/cubicle-survivors/pull/113))

## [0.1.111] - 2026-12-27 00:44 UTC - Materials to collect
<!-- pictures: icon clips, icon goldstamp -->

### Added
- Materials: every floor has its own, from paper clips to motor oil. Bosses leave some behind, and three times a day a find spot appears: stand in the circle for a moment to collect it. Final bosses from stress 3 on also drop golden stamps. You keep everything even if you lose, and the HR office shows it under Team. Soon it will strengthen your starting weapons. Not in the daily shift and the boss marathon. ([#110](https://github.com/enr-beck/cubicle-survivors/pull/110))
- The simulation shows how much material the bot collects per run (for development). ([#110](https://github.com/enr-beck/cubicle-survivors/pull/110))

## [0.1.110] - 2026-12-27 00:19 UTC - Slightly easier server room

### Changed
- The server room is slightly easier: enemies there have about 7% less health, bosses stay the same. It had become harder than intended. ([#109](https://github.com/enr-beck/cubicle-survivors/pull/109))

## [0.1.109] - 2026-12-27 00:07 UTC - Workshop for starting weapons

### Added
- Workshop in the HR office, under Team: once you survive a day with a character, you can rebuild their starting weapon there for €300 per variant and switch for free afterwards. Variants play differently but are about as strong. They don't count in the daily shift. ([#108](https://github.com/enr-beck/cubicle-survivors/pull/108))
- The first four weapons have two variants each: Heavy-Duty Stapler and Plier Stapler, Espresso Cups and Jumbo Mugs, Single-Hole Punch and Confetti Cannon, Ristretto and Filter Coffee. ([#108](https://github.com/enr-beck/cubicle-survivors/pull/108))
- `--variant` in the simulation measures a variant (for development). ([#108](https://github.com/enr-beck/cubicle-survivors/pull/108))

## [0.1.108] - 2026-12-27 00:00 UTC - Screens for the leaderboard

### Added
- Screens for the leaderboard of the daily shift, the privacy notice and the imprint. They stay hidden until the service is live (for development). ([#107](https://github.com/enr-beck/cubicle-survivors/pull/107))

## [0.1.107] - 2026-12-26 23:56 UTC - Fairer points in the daily shift

### Added
- Service for a shared leaderboard of the daily shift, with setup and deployment for the server of Quadrant Reign. It is not live yet (for development). ([#105](https://github.com/enr-beck/cubicle-survivors/pull/105))

### Changed
- In the daily shift, enemies only bring points until 17:00. After that, only bosses and a quick win do, so it no longer pays to let the last boss live. ([#105](https://github.com/enr-beck/cubicle-survivors/pull/105))

## [0.1.106] - 2026-12-26 23:44 UTC - Faster browser tests

### Changed
- Browser tests on GitHub finish faster: desktop and phone size run at the same time, and the check of all screens draws the game smaller (for development). ([#106](https://github.com/enr-beck/cubicle-survivors/pull/106))

### Fixed
- The test of the boss portrait no longer fails at random in phone size (for development). ([#106](https://github.com/enr-beck/cubicle-survivors/pull/106))

## [0.1.105] - 2026-12-26 23:28 UTC - More room in the HR office

### Changed
- On large screens, the HR office uses the space on both sides: more characters, floors, upgrades and achievements side by side, less scrolling. ([#104](https://github.com/enr-beck/cubicle-survivors/pull/104))

## [0.1.104] - 2026-12-26 23:23 UTC - Slightly harder open-plan office

### Changed
- The open-plan office is slightly harder again: about 9% more enemies come. It had become easier than intended. ([#103](https://github.com/enr-beck/cubicle-survivors/pull/103))

## [0.1.103] - 2026-12-26 22:58 UTC - Spanish and French

### Added
- The game now also speaks Spanish and French, and starts in them if your browser prefers them. "What's new?" stays in English there. ([#102](https://github.com/enr-beck/cubicle-survivors/pull/102))

### Changed
- On the start screen, the language is now a list with full names. ([#102](https://github.com/enr-beck/cubicle-survivors/pull/102))

### Fixed
- In the statistics, long names no longer push the numbers out of their row on a phone. ([#102](https://github.com/enr-beck/cubicle-survivors/pull/102))

## [0.1.102] - 2026-12-26 22:27 UTC - Seven new enemies
<!-- pictures: icon racer, icon auditor -->

### Added
- Internship report from 11:00, a thick stack of paper that gets smaller and faster with every hit. On floors without much paper it stays away. ([#100](https://github.com/enr-beck/cubicle-survivors/pull/100))
- Swivel chair racer from 14:00. He takes a run-up, races straight ahead, bounces off furniture and is dizzy afterwards. ([#100](https://github.com/enr-beck/cubicle-survivors/pull/100))
- Tax auditor from 15:00. His shield of files stops everything except puddles and plants, so hit him from behind. ([#100](https://github.com/enr-beck/cubicle-survivors/pull/100))
- Works council member from 16:00. The first hit on every enemy near him bounces off. ([#100](https://github.com/enr-beck/cubicle-survivors/pull/100))
- Three colleagues who each stay on one floor from 13:00: the birthday colleague in the open-plan office hands out cake that heals enemies unless you snatch it, the system administrator in the server room closes off your way with barrier tape, and the queue jumper in the canteen shoves everyone aside. ([#100](https://github.com/enr-beck/cubicle-survivors/pull/100))

### Changed
- The new enemies replace some of the file binders, thieves, copiers and colleagues instead of coming on top. ([#100](https://github.com/enr-beck/cubicle-survivors/pull/100))

## [0.1.101] - 2026-12-26 22:10 UTC - Fan and building engineer
<!-- pictures: character technician, icon fan -->

### Added
- New weapon: The fan blows away whoever comes too close. You unlock it with the achievement "Update postponed" by winning in the server room. ([#101](https://github.com/enr-beck/cubicle-survivors/pull/101))
- New gear: The extension cord makes all weapons knock enemies back further. With it, the fan gets promoted to the air conditioning, whose icy gusts briefly freeze enemies. ([#101](https://github.com/enr-beck/cubicle-survivors/pull/101))
- New character: The building engineer starts with the fan and has 40% more knockback. ([#101](https://github.com/enr-beck/cubicle-survivors/pull/101))
- When pausing, the table of all values also shows the knockback. ([#101](https://github.com/enr-beck/cubicle-survivors/pull/101))

### Changed
- The achievement "Update postponed" now unlocks the fan instead of paying €250. ([#101](https://github.com/enr-beck/cubicle-survivors/pull/101))

## [0.1.100] - 2026-12-26 20:46 UTC - Closing credits

### Added
- Closing credits after every win in the car park: you get into your old car and drive into the sunset, while the text tells what became of all twenty-two bosses. Any key or tap skips them. ([#99](https://github.com/enr-beck/cubicle-survivors/pull/99))
- Once you have won in the car park, you can watch the credits again in the HR office, under achievements. ([#99](https://github.com/enr-beck/cubicle-survivors/pull/99))
- A music track of their own for the credits. ([#99](https://github.com/enr-beck/cubicle-survivors/pull/99))

## [0.1.99] - 2026-12-26 20:40 UTC - Enemies of the car park
<!-- pictures: icon ticket, icon marten -->

### Added
- The car park has its own enemies: parking ticket, exhaust cloud, jerrycan, car alarm, stack of tyres, satnav, marten and charging station. ([#98](https://github.com/enr-beck/cubicle-survivors/pull/98))
- The car park appears in the daily shift, on about one day in ten. ([#98](https://github.com/enr-beck/cubicle-survivors/pull/98))

### Changed
- Enemies in the car park deal 9% more damage, it was no harder than the executive floor. ([#98](https://github.com/enr-beck/cubicle-survivors/pull/98))

## [0.1.98] - 2026-12-26 20:06 UTC - Pay station and parking attendant
<!-- pictures: boss paystation, boss attendant -->

### Added
- The pay station as the boss at 12:00 in the car park. It spits tickets and closes barriers around you while coins drop from above. One side stays open, or you roll through the arms. ([#97](https://github.com/enr-beck/cubicle-survivors/pull/97))
- The parking attendant as the boss at 15:00 in the car park. He throws wheel clamps, calls a tow truck and announces no stopping, during which you must not stand still. ([#97](https://github.com/enr-beck/cubicle-survivors/pull/97))
- Achievements "Exact change" and "Free parking" for the two of them. ([#97](https://github.com/enr-beck/cubicle-survivors/pull/97))

### Changed
- The boss marathon now has twenty-two bosses, the company car comes last. ([#97](https://github.com/enr-beck/cubicle-survivors/pull/97))

## [0.1.97] - 2026-12-26 19:37 UTC - An achievement for every boss

### Added
- Every boss now has an achievement of its own. Eleven are new, for example "Password changed" for the hacker and "Good dog" for the guard dog. They bring between €100 and €250 each. ([#96](https://github.com/enr-beck/cubicle-survivors/pull/96))

### Changed
- "Paper jam cleared" now only counts the printer and "Meeting adjourned" only the meeting. Anyone who already has them keeps them. ([#96](https://github.com/enr-beck/cubicle-survivors/pull/96))

## [0.1.96] - 2026-12-26 19:34 UTC - All values in the pause screen

### Added
- The pause screen shows a card with the current values for every weapon and what every piece of gear gives in total. ([#95](https://github.com/enr-beck/cubicle-survivors/pull/95))

### Changed
- Instead of only the bonuses, the pause screen lists all values of your character. Hover or tap to see where a value comes from, for example character, shop or gear. ([#95](https://github.com/enr-beck/cubicle-survivors/pull/95))

## [0.1.95] - 2026-12-26 19:31 UTC - Underground car park
<!-- highlight -->
<!-- pictures: place carpark, boss companycar -->

### Added
- Underground car park as the seventh and last floor. Cars drive along the lanes and hit you and your enemies, but wait at the barriers. A yellow light means that a barrier is about to open. It opens with a win on the executive floor and pays two and a half times as much as the open-plan office. ([#94](https://github.com/enr-beck/cubicle-survivors/pull/94))
- The boss's company car as the final boss. It races along a line shown beforehand, flashes its headlights and calls a motorcade. When the engine gives out, the boss gets out and carries on on foot. ([#94](https://github.com/enr-beck/cubicle-survivors/pull/94))
- Achievement "Drive home safely" for a win in the car park and five music tracks for it. ([#94](https://github.com/enr-beck/cubicle-survivors/pull/94))

## [0.1.94] - 2026-12-26 19:19 UTC - Coffee machine as a boss
<!-- pictures: boss coffeemaker -->

### Added
- Coffee machine as a new boss in the open-plan office. At 12:00 it takes turns with the printer. It splashes hot puddles at your feet and ahead of you, and its steam jet turns around once. Walk out of its circle or roll through it. ([#93](https://github.com/enr-beck/cubicle-survivors/pull/93))

### Changed
- The boss marathon now has nineteen bosses. "Paper jam cleared" also counts the coffee machine. ([#93](https://github.com/enr-beck/cubicle-survivors/pull/93))

## [0.1.93] - 2026-12-26 19:03 UTC - Enemies of the archive
<!-- pictures: icon bat, icon microfilm -->

### Added
- The archive has its own enemies: index card, bat, archive box, microfilm reader, bundle of files with loose sheets, inventory list, archive mouse and fax machine. They are as strong as their counterparts in the open-plan office. ([#92](https://github.com/enr-beck/cubicle-survivors/pull/92))
- Picture of the archive in the README (for development). ([#92](https://github.com/enr-beck/cubicle-survivors/pull/92))

### Changed
- The archive now takes part in the daily shift. The open-plan office still appears on about 40% of the days, the five other floors on 12% each. ([#92](https://github.com/enr-beck/cubicle-survivors/pull/92))

## [0.1.92] - 2026-12-26 18:31 UTC - Bosses of the archive
<!-- pictures: boss rollshelf, boss privacy -->

### Added
- The archive has its own bosses at 12:00 and 15:00. The rolling shelf sends two shelf walls towards you, each with a gap to slip through. The data protection officer blacks out strips of the floor, and when the deletion deadline is running, only the green circle is safe. ([#91](https://github.com/enr-beck/cubicle-survivors/pull/91))

### Changed
- The boss marathon now has eighteen bosses. "Paper jam cleared" and "Meeting adjourned" also count the two new ones. ([#91](https://github.com/enr-beck/cubicle-survivors/pull/91))

### Fixed
- A check of the game rules failed at random (for development). ([#91](https://github.com/enr-beck/cubicle-survivors/pull/91))

## [0.1.91] - 2026-12-26 18:28 UTC - Archive as a new floor
<!-- pictures: place archive, boss archivist -->

### Added
- Archive as a new floor between the mail room and the executive floor: narrow aisles between shelves and little light. Ceiling lamps switch on where you walk, and also for bosses and special enemies. It opens with a win in the mail room and pays twice as much as the open-plan office. ([#89](https://github.com/enr-beck/cubicle-survivors/pull/89))
- The forgotten archivist is the final boss of the archive. The index cards come back, shelves fall on you, and between three lanterns in the dark only the real one swings. ([#89](https://github.com/enr-beck/cubicle-survivors/pull/89))
- Achievement "Case closed" for defeating the archivist, with €400, and five music tracks for the archive. ([#89](https://github.com/enr-beck/cubicle-survivors/pull/89))

### Changed
- The executive floor now opens with a win in the archive, even if you could already play it. It pays 125% more than the open-plan office instead of 100% more, and its achievement brings €450 instead of €400. ([#89](https://github.com/enr-beck/cubicle-survivors/pull/89))

## [0.1.90] - 2026-12-26 18:23 UTC - Status effects

### Added
- Status effects: sticky notes make enemies stuck, spilled coffee scalds them and the mass email confuses them. Two matching weapons each then deal 25% more damage, for example the stapler to stuck enemies. The cards of new weapons and the sidebar name the pairs. ([#90](https://github.com/enr-beck/cubicle-survivors/pull/90))

### Changed
- Scalded enemies keep burning for two seconds after leaving the puddle, confused ones stumble around for a second. Bosses burn too, but do not get confused. ([#90](https://github.com/enr-beck/cubicle-survivors/pull/90))
- Enemies on the executive floor deal 5% more damage, because the combinations make it easier. ([#90](https://github.com/enr-beck/cubicle-survivors/pull/90))

## [0.1.89] - 2026-12-26 17:21 UTC - Sticky notes and project manager
<!-- pictures: character projectlead, icon stickypad -->

### Added
- Sticky notes as a new weapon: they stick to enemies, slow them down and burst after a moment. Promoted to Paper Chaos, every burst sends more notes to the neighbours. The achievement "Fully equipped" unlocks them, for three pieces of gear at level 5 in one run. ([#88](https://github.com/enr-beck/cubicle-survivors/pull/88))
- Highlighter as new gear: 6% more chance of critical hits per level, for all weapons. ([#88](https://github.com/enr-beck/cubicle-survivors/pull/88))
- The project manager as the twelfth character. She starts with sticky notes and lands critical hits more often, but has less health. ([#88](https://github.com/enr-beck/cubicle-survivors/pull/88))
- Plan for status effects in the backlog (for development). ([#88](https://github.com/enr-beck/cubicle-survivors/pull/88))

### Changed
- "Company outing" now also needs a win with the project manager. If you already have the achievement, you keep it. ([#88](https://github.com/enr-beck/cubicle-survivors/pull/88))

## [0.1.88] - 2026-12-26 15:45 UTC - Enemies of the mail room
<!-- pictures: icon mailbag, icon pigeon -->

### Added
- The mail room has its own enemies: postage stamp, airmail letter, parcel, doorbell, mailbag with letters, customs form, carrier pigeon and franking machine. They are as strong as their counterparts in the open-plan office. ([#87](https://github.com/enr-beck/cubicle-survivors/pull/87))
- Picture of the mail room in the README (for development). ([#87](https://github.com/enr-beck/cubicle-survivors/pull/87))

### Changed
- The mail room now takes part in the daily shift. The open-plan office still appears on about 40% of the days, the four other floors on 15% each. ([#87](https://github.com/enr-beck/cubicle-survivors/pull/87))
- Enemies in the mail room deal 4% more damage. ([#87](https://github.com/enr-beck/cubicle-survivors/pull/87))

## [0.1.87] - 2026-12-26 15:36 UTC - Pneumatic tube and guard dog
<!-- pictures: boss tube, boss dog -->

### Added
- The pneumatic tube is waiting in the mail room at 12:00 instead of the printer. It disappears into the floor and shoots out of one of three openings. ([#86](https://github.com/enr-beck/cubicle-survivors/pull/86))
- The guard dog comes at 15:00 instead of the meeting. It leaps at you three times and barks you away. Afterwards it is out of breath and takes 50% more damage. ([#86](https://github.com/enr-beck/cubicle-survivors/pull/86))

### Changed
- The boss marathon now also leads through the mail room and has fifteen bosses instead of twelve. ([#86](https://github.com/enr-beck/cubicle-survivors/pull/86))
- Enemies in the mail room deal 10% more damage, and 3% more of them come. With the new bosses the bot had won too often. ([#86](https://github.com/enr-beck/cubicle-survivors/pull/86))

## [0.1.86] - 2026-12-26 15:00 UTC - Mail room as a new floor
<!-- pictures: place mailroom, boss sorter -->

### Added
- Mail room as a new floor between the canteen and the executive floor: conveyor belts carry you and the enemies along, and parcels fall from chutes. It opens with a win in the canteen and pays 75% more. ([#85](https://github.com/enr-beck/cubicle-survivors/pull/85))
- The parcel sorting machine is the final boss of the mail room. It pulls you in on its belts, drops fragile parcels and scans the room with a beam you can roll through. ([#85](https://github.com/enr-beck/cubicle-survivors/pull/85))
- Achievement "Return to sender" for defeating it, with €350, and five music tracks for the mail room. ([#85](https://github.com/enr-beck/cubicle-survivors/pull/85))
- `test.s` passes the attacks of the board and the sorting machine on to the bot (for development). ([#85](https://github.com/enr-beck/cubicle-survivors/pull/85))

### Changed
- The executive floor now opens with a win in the mail room, even if you could already play it. It pays twice as much as the open-plan office instead of 75% more, and its achievement brings €400 instead of €350. ([#85](https://github.com/enr-beck/cubicle-survivors/pull/85))
- The executive floor is harder: enemies deal 19% more damage, and 6% more of them come. The bot had won there more often than in the canteen. ([#85](https://github.com/enr-beck/cubicle-survivors/pull/85))

## [0.1.85] - 2026-12-26 14:21 UTC - No CI for Markdown files

### Changed
- CI no longer runs when only Markdown files change, apart from the two changelogs (for development). ([#84](https://github.com/enr-beck/cubicle-survivors/pull/84))

## [0.1.84] - 2026-12-26 13:56 UTC - Plan for more languages

### Added
- Backlog entry for more languages: order, timing and what to keep in mind (for development). ([#83](https://github.com/enr-beck/cubicle-survivors/pull/83))

## [0.1.83] - 2026-12-26 13:54 UTC - Language of your browser

### Changed
- On the first start, the game picks its language from the preferred languages of the browser. If none of them has a translation, it starts in English. ([#82](https://github.com/enr-beck/cubicle-survivors/pull/82))

## [0.1.82] - 2026-12-26 13:48 UTC - CI status in the README

### Added
- The README shows whether the latest CI run passed (for development). ([#81](https://github.com/enr-beck/cubicle-survivors/pull/81))

## [0.1.81] - 2026-12-26 13:47 UTC - Boss marathon
<!-- highlight -->

### Added
- Boss marathon: all twelve bosses one after the other, each on its own floor. It opens with the first win in the open-plan office, and the start screen has a button for it. ([#78](https://github.com/enr-beck/cubicle-survivors/pull/78))
- Achievement "Clean sweep" for defeating all twelve bosses in the marathon, with €500. ([#78](https://github.com/enr-beck/cubicle-survivors/pull/78))
- The simulation can play the marathon with `--mode marathon` (for development). ([#78](https://github.com/enr-beck/cubicle-survivors/pull/78))

## [0.1.80] - 2026-12-26 13:36 UTC - Muzzle flashes

### Added
- Stapler and foam blaster have a muzzle flash when they fire, also as super weapons. With the effects off there is none. ([#80](https://github.com/enr-beck/cubicle-survivors/pull/80))

## [0.1.79] - 2026-12-26 13:35 UTC - Plan for the mail room

### Added
- Plan for the mail room, a new place to work before the executive floor: surroundings, bosses, enemies and steps (for development). ([#79](https://github.com/enr-beck/cubicle-survivors/pull/79))

## [0.1.78] - 2026-12-26 13:11 UTC - Better shop upgrades

### Changed
- Works council and Veto: every bought reshuffle or dismissal that is left pays €10 after a win. ([#77](https://github.com/enr-beck/cubicle-survivors/pull/77))
- Training course: at level 10 there are four cards to pick from at every fifth level. ([#77](https://github.com/enr-beck/cubicle-survivors/pull/77))
- Soft insoles: the dodge roll is ready up to 20% sooner. ([#77](https://github.com/enr-beck/cubicle-survivors/pull/77))
- Thermos flask: it heals twice as much below 30% health. ([#77](https://github.com/enr-beck/cubicle-survivors/pull/77))
- The office shop shows what an upgrade gives you now and at the next level. ([#77](https://github.com/enr-beck/cubicle-survivors/pull/77))

## [0.1.77] - 2026-12-26 12:37 UTC - Every floor harder than the last

### Changed
- Every floor is now harder than the one before: more enemies that deal more damage, a little in the open-plan office and the most on the executive floor. Each enemy gives slightly less XP in return, so the total stays about the same. This also applies in the daily shift. ([#76](https://github.com/enr-beck/cubicle-survivors/pull/76))
- The overview of enemies shows damage and XP for the selected floor. ([#76](https://github.com/enr-beck/cubicle-survivors/pull/76))

## [0.1.76] - 2026-12-26 03:50 UTC - Enemies of the executive floor
<!-- pictures: icon piggybank, icon safe -->

### Added
- The executive floor has its own enemies: business card, paper plane, safe, conference spider, org chart, presentation, piggy bank and signature machine. They behave like their colleagues in the open-plan office. ([#75](https://github.com/enr-beck/cubicle-survivors/pull/75))

### Changed
- The daily shift also takes place on the executive floor, on about every fifth day. The open-plan office comes up on about 40% of the days, the server room and the canteen on 20% each. ([#75](https://github.com/enr-beck/cubicle-survivors/pull/75))
- Picture of the executive floor in the README (for development). ([#75](https://github.com/enr-beck/cubicle-survivors/pull/75))

## [0.1.75] - 2026-12-26 03:33 UTC - Overview of enemies

### Added
- Overview of enemies in the HR office under Achievements: who appears on which floor, with health, damage, speed and how often you have defeated them there. Anyone you have never defeated is only a shadow. ([#74](https://github.com/enr-beck/cubicle-survivors/pull/74))

## [0.1.74] - 2026-12-26 03:27 UTC - Paper shredder and golf cart
<!-- pictures: boss shredder, boss golfcart -->

### Added

- New boss on the executive floor at 12:00: the paper shredder. It sucks in you, enemies and XP. Enemies fall apart inside, and afterwards it throws all of the XP back out. ([#72](https://github.com/enr-beck/cubicle-survivors/pull/72))
- New boss on the executive floor at 15:00: the supervisory board in a golf cart. It runs over everyone in its way, and its golf balls bounce off the edge of the screen once. ([#72](https://github.com/enr-beck/cubicle-survivors/pull/72))
- Large portraits for the paper shredder, the supervisory board and the board when they make their entrance. ([#72](https://github.com/enr-beck/cubicle-survivors/pull/72))

## [0.1.73] - 2026-12-26 03:20 UTC - Five stress levels

### Added

- Five stress levels on every floor, chosen below the workday. Each adds a drawback and keeps the previous ones: half the healing, 40% more damage from enemies, a slower dodge roll, two bosses at once and tougher enemies. Each level pays 10% more. ([#73](https://github.com/enr-beck/cubicle-survivors/pull/73))
- The first win on a floor opens stress 1 there, a win at the highest open level the next one. Floors you have already won count. The daily shift stays without stress. ([#73](https://github.com/enr-beck/cubicle-survivors/pull/73))
- The statistics show runs and wins per stress level. ([#73](https://github.com/enr-beck/cubicle-survivors/pull/73))

## [0.1.72] - 2026-12-26 03:05 UTC - English code comments

### Changed
- All comments in the code, test names and messages of tests and scripts are now in English (for development). ([#71](https://github.com/enr-beck/cubicle-survivors/pull/71))

## [0.1.71] - 2026-12-26 02:50 UTC - Executive floor
<!-- pictures: place executive, boss ceo -->

### Added
- New place to work: the executive floor. It opens once you win in the canteen and pays 75% more. You are faster on polished marble, and revolving doors carry you to the other side. Nothing can hurt you inside, but enemies are flung out. ([#70](https://github.com/enr-beck/cubicle-survivors/pull/70))
- New final boss: the board. Its three members protect each other, only the one who has the floor takes full damage. You win once all three are defeated. ([#70](https://github.com/enr-beck/cubicle-survivors/pull/70))
- Five music tracks for the executive floor and the achievement “Voted out” for €350. ([#70](https://github.com/enr-beck/cubicle-survivors/pull/70))

## [0.1.70] - 2026-12-26 02:46 UTC - Large portraits

### Added
- Large portraits of all eleven characters in the HR office, also in the outfit you bought. ([#69](https://github.com/enr-beck/cubicle-survivors/pull/69))
- Every boss shows its portrait in a corner of the screen when it appears. It never blocks the controls and makes way when danger is behind it. With “Effects: off” there is no portrait. ([#69](https://github.com/enr-beck/cubicle-survivors/pull/69))

## [0.1.69] - 2026-12-26 02:39 UTC - Smoother movement

### Added
- Characters, enemies and bosses blink now and then, and hair and bags swing along when walking. With “reduced motion” on your device, both stay still. ([#68](https://github.com/enr-beck/cubicle-survivors/pull/68))

### Changed
- Walking looks smoother: twelve drawings per cycle instead of two, for your character, enemies and bosses. Feet move against each other and lift off the floor. ([#68](https://github.com/enr-beck/cubicle-survivors/pull/68))

## [0.1.68] - 2026-12-26 02:37 UTC - Publishing works again

### Fixed
- Leftover merge conflict markers in the rule checks and the documentation, which blocked publishing (for development). ([#67](https://github.com/enr-beck/cubicle-survivors/pull/67))

## [0.1.67] - 2026-12-26 02:34 UTC - Camera setting

### Added
- Setting “Camera”: “Close” enlarges the playing field so that details are easier to see, but you spot enemies later. Nothing else changes, also not in the daily shift. ([#66](https://github.com/enr-beck/cubicle-survivors/pull/66))

## [0.1.66] - 2026-12-26 02:31 UTC - English documentation

### Changed
- README, CLAUDE.md and all planning documents are now in English, and so are new comments, commit messages and pull requests (for development). ([#65](https://github.com/enr-beck/cubicle-survivors/pull/65))

## [0.1.65] - 2026-12-26 02:30 UTC - Daily shift with everything in it

### Changed
- The daily shift now includes everything right away: all characters, the canteen, all weapons and gear, small bonuses and the dodge roll. Until now most of this was due to start on January 1, 2027. ([#64](https://github.com/enr-beck/cubicle-survivors/pull/64))

### Removed
- Saves from earlier versions are no longer converted. Money, achievements, characters and purchases in a current save stay. Rubber band and potted plant now always need their current achievements. ([#64](https://github.com/enr-beck/cubicle-survivors/pull/64))

## [0.1.64] - 2026-12-26 02:26 UTC - Ideas for floors and game modes

### Added
- Backlog lists the order of all seven places to work, with ideas for a mail room, a basement archive, an underground car park and closing credits (for development). ([#62](https://github.com/enr-beck/cubicle-survivors/pull/62))
- Backlog has three more ideas: a boss marathon, status effects and a workshop for starting weapons (for development). ([#62](https://github.com/enr-beck/cubicle-survivors/pull/62))

## [0.1.63] - 2026-12-26 02:23 UTC - Pictures in the README

### Added
- Pictures of all three floors and all eleven characters in the README, with a short paragraph in English (for development). ([#60](https://github.com/enr-beck/cubicle-survivors/pull/60))

## [0.1.62] - 2026-12-26 02:21 UTC - Graphics card effects for everyone

### Changed
- “Effects: full” now always includes the graphics card effects: more glow, and shockwaves, the fire alarm and the hacker distort the picture. ([#63](https://github.com/enr-beck/cubicle-survivors/pull/63))

### Removed
- The trial setting “Graphics card”, which is no longer needed. ([#63](https://github.com/enr-beck/cubicle-survivors/pull/63))

## [0.1.61] - 2026-12-26 02:16 UTC - No more white playing field

### Fixed
- With full effects, the playing field no longer turns completely white after some enemies are defeated, for example copies made by the copier. ([#61](https://github.com/enr-beck/cubicle-survivors/pull/61))

## [0.1.60] - 2026-12-26 02:13 UTC - Plan for the executive floor

### Added
- Plan for the executive floor, the fourth place to work: surroundings, bosses, enemies and steps (for development). ([#59](https://github.com/enr-beck/cubicle-survivors/pull/59))

## [0.1.59] - 2026-12-26 02:07 UTC - More upgrade levels, fairer prices

### Changed
- Nine of the 14 upgrades in the shop now go up to level 10, in smaller steps. Pay rise, magnetic name tag, meal vouchers and thermos flask can also reach a higher maximum than before. ([#55](https://github.com/enr-beck/cubicle-survivors/pull/55))
- All upgrade prices now depend on how much the upgrade helps. First levels are often cheaper, everything together costs more. What you already bought is converted: it is at least as strong as before, and you get back anything you overpaid. ([#55](https://github.com/enr-beck/cubicle-survivors/pull/55))

## [0.1.58] - 2026-12-26 01:57 UTC - Notice about new versions

### Added
- When a new version is out, a bar at the top of the screen says so, with a button to reload. During a run it waits until the run is over. ([#57](https://github.com/enr-beck/cubicle-survivors/pull/57))

## [0.1.57] - 2026-12-26 01:52 UTC - Exact values when levelling up

### Changed
- Level-up cards show exactly what changes, such as “+40% damage” or “+1 mug” instead of “More damage”. Drawbacks are marked in red, and promotions list their values too. ([#58](https://github.com/enr-beck/cubicle-survivors/pull/58))
- The magnet states its pickup range: 30% larger per level. ([#58](https://github.com/enr-beck/cubicle-survivors/pull/58))

## [0.1.56] - 2026-12-26 01:37 UTC - Dodge roll

### Added
- Dodge roll: press the space bar, A on a controller or the new button on a phone to roll a short way on your office chair. Nothing can hurt you while you roll, and the ring at your feet shows when you can roll again. The daily shift has it from 1 January 2027. ([#56](https://github.com/enr-beck/cubicle-survivors/pull/56))

### Changed
- Enemies can take 8% more damage, 18% in the canteen, to make up for the dodge roll. Bosses stay the same. ([#56](https://github.com/enr-beck/cubicle-survivors/pull/56))

## [0.1.55] - 2026-12-26 01:33 UTC - Graphics card effects as a trial

### Added
- New trial setting “Graphics card”: more glow, and shockwaves, the fire alarm and the hacker distort the picture. Off by default. ([#54](https://github.com/enr-beck/cubicle-survivors/pull/54))

## [0.1.54] - 2026-12-26 01:26 UTC - Light, debris and big boss entrances

### Added
- Defeated enemies fall apart into pieces, paper scraps, crumbs, splinters, sparks or drops, depending on what they are. ([#53](https://github.com/enr-beck/cubicle-survivors/pull/53))
- Light in every workplace: ceiling lamps cast cones of light, screens, server lights and the laser pointer glow, and the light turns warmer towards the end of the day. ([#53](https://github.com/enr-beck/cubicle-survivors/pull/53))
- Bosses enter with a moment of slow motion, a harmless shockwave and swaying lamps. Promotions shine in gold. ([#53](https://github.com/enr-beck/cubicle-survivors/pull/53))
- Office chairs and briefcases leave trails, and coffee steams. ([#53](https://github.com/enr-beck/cubicle-survivors/pull/53))
- New setting “Effects” with the choices off, low and full. ([#53](https://github.com/enr-beck/cubicle-survivors/pull/53))

## [0.1.53] - 2026-12-26 01:17 UTC - Settings

### Added
- Settings on the title screen and in the pause menu: separate volume for music and sound effects, language, full screen, resolution and screen shake. ([#52](https://github.com/enr-beck/cubicle-survivors/pull/52))

## [0.1.52] - 2026-12-26 01:13 UTC - Finer server room and canteen

### Changed
- Finer graphics in the server room and the canteen too: enemies, bosses and furniture have light, shadow and many small details. ([#51](https://github.com/enr-beck/cubicle-survivors/pull/51))
- Both floors have more detailed tiles and small clutter such as screws, labels, napkins and straws. It is only decoration and never blocks your way. ([#51](https://github.com/enr-beck/cubicle-survivors/pull/51))

## [0.1.51] - 2026-12-26 01:12 UTC - Music for every floor

### Added
- Fourteen new pieces of background music: every workplace now has five of its own, shuffled anew in every run. ([#50](https://github.com/enr-beck/cubicle-survivors/pull/50))

### Changed
- The music you already know now plays only in the open-plan office. ([#50](https://github.com/enr-beck/cubicle-survivors/pull/50))

## [0.1.50] - 2026-12-26 00:56 UTC - Finer open-plan office

### Changed
- Finer graphics in the open-plan office: characters, enemies, bosses and furniture have light, shadow and many small details. ([#46](https://github.com/enr-beck/cubicle-survivors/pull/46))
- The office floor is livelier, with paper, cables, stains and rugs, and there are three different desks. The clutter is only decoration and never blocks your way. ([#46](https://github.com/enr-beck/cubicle-survivors/pull/46))

### Fixed
- The leaves of the office plants are no longer cut off at the sides. ([#46](https://github.com/enr-beck/cubicle-survivors/pull/46))

## [0.1.49] - 2026-12-26 00:55 UTC - Tray trolleys are back

### Fixed
- The canteen shows its tray trolleys again instead of the Wheeled Suitcase. ([#48](https://github.com/enr-beck/cubicle-survivors/pull/48))

## [0.1.48] - 2026-12-26 00:53 UTC - Clearer notes on the controller

### Changed
- The German notes on the controller now say “scrollt” instead of the ambiguous “rollt” (for development). ([#49](https://github.com/enr-beck/cubicle-survivors/pull/49))

## [0.1.47] - 2026-12-26 00:45 UTC - Play with a controller

### Added
- Play with a controller: walk with the left stick or the D-pad and choose in every menu the same way. A selects, B goes back, Start pauses, LB and RB switch sections in the HR office, the right stick scrolls and Back turns the sound on or off. ([#47](https://github.com/enr-beck/cubicle-survivors/pull/47))
- The game pauses when the controller loses its connection during a run. ([#47](https://github.com/enr-beck/cubicle-survivors/pull/47))

## [0.1.46] - 2026-12-26 00:36 UTC - Statistics

### Added
- Statistics in the HR office, under Achievements: from now on the game counts your runs and wins per workplace, workday, character and number of upgrades bought. The daily shift is counted separately, and everything stays on your device. ([#45](https://github.com/enr-beck/cubicle-survivors/pull/45))

## [0.1.45] - 2026-12-26 00:23 UTC - Sidebar with your bonuses

### Added
- When you level up or pause, a sidebar shows your weapons, your gear and the sum of all your current bonuses. ([#44](https://github.com/enr-beck/cubicle-survivors/pull/44))
- Hover over a weapon or gear icon there, or tap it on a phone, to see what it does and how much it gives you. ([#44](https://github.com/enr-beck/cubicle-survivors/pull/44))

## [0.1.44] - 2026-12-26 00:18 UTC - Dismiss offers and eight upgrades

### Added
- Dismiss: once per run, strike a weapon or piece of gear from the offers when you level up, and it stays away for the rest of the day. This also works in the daily shift. ([#43](https://github.com/enr-beck/cubicle-survivors/pull/43))
- Eight new upgrades in the shop: more dismissals, slow healing, larger pickup range, a starting weapon at level 2, a pick right at the start, more experience, longer invulnerability after a hit, and more healing from sandwiches and cake. ([#43](https://github.com/enr-beck/cubicle-survivors/pull/43))

### Changed
- Two performance targets are stricter: at most one instead of two pieces of gear, and never below 70% instead of 50% health. ([#43](https://github.com/enr-beck/cubicle-survivors/pull/43))

## [0.1.43] - 2026-12-26 00:13 UTC - Briefcase and sales rep
<!-- pictures: character salesrep, icon salescase -->

### Added
- New weapon **Briefcase**: flies to the nearest enemy and comes back, hitting both ways. With the new File Cart, which makes projectiles bigger, it can be promoted to the Wheeled Suitcase, which drags enemies away from you. ([#40](https://github.com/enr-beck/cubicle-survivors/pull/40))
- New character Sales rep, who carries five weapons but only three pieces of gear. ([#40](https://github.com/enr-beck/cubicle-survivors/pull/40))
- The new achievement “Clean bill of health” (defeat the boss without needing the sick note) unlocks the briefcase and the file cart. The daily shift has both from 1 January 2027. ([#40](https://github.com/enr-beck/cubicle-survivors/pull/40))

### Changed
- You now also need the sales rep for the achievement “Company outing”. If you already have it, you keep it. ([#40](https://github.com/enr-beck/cubicle-survivors/pull/40))
- The “Promotion round” target asks the sales rep for three weapons instead of four, which is all they can promote. ([#40](https://github.com/enr-beck/cubicle-survivors/pull/40))

## [0.1.42] - 2026-12-26 00:10 UTC - Small bonuses without limit

### Added
- Once your weapons and gear are maxed out, levelling up offers small bonuses that stack without limit: 2% more damage, 1% more speed or 5 more health. In the daily shift they start on January 1, 2027. ([#42](https://github.com/enr-beck/cubicle-survivors/pull/42))

## [0.1.41] - 2026-12-26 00:06 UTC - Round health values for bosses

### Changed
- Every boss now starts from a round number of health. The bosses at 12:00 and 15:00 and the head cook are slightly tougher. ([#41](https://github.com/enr-beck/cubicle-survivors/pull/41))

## [0.1.40] - 2026-12-25 23:57 UTC - Colleague with a cold and micromanager
<!-- pictures: icon sneezer, icon micromanager -->

### Added
- A colleague with a cold joins the enemies from 14:00. A red circle shows where she is about to sneeze, and the cloud hurts you and other enemies. ([#39](https://github.com/enr-beck/cubicle-survivors/pull/39))
- The micromanager keeps her distance from 15:00 and watches you. While you are in her field of view, your weapons reload more slowly. ([#39](https://github.com/enr-beck/cubicle-survivors/pull/39))

## [0.1.39] - 2026-12-25 23:49 UTC - Level-up heading fits small phones

### Changed
- CI checks the game rules and the build in the browser at the same time and no longer installs system packages (for development). ([#38](https://github.com/enr-beck/cubicle-survivors/pull/38))

### Fixed
- On small phones, the heading above the sticky notes could be cut off at the top when you levelled up with a performance target. ([#38](https://github.com/enr-beck/cubicle-survivors/pull/38))

## [0.1.38] - 2026-12-25 23:46 UTC - Canteen in the daily shift

### Added
- From January 1, 2027, the daily shift takes place in the canteen on about one day in four. ([#37](https://github.com/enr-beck/cubicle-survivors/pull/37))

### Changed
- The head cook takes a little more to defeat. ([#37](https://github.com/enr-beck/cubicle-survivors/pull/37))

## [0.1.37] - 2026-12-25 23:45 UTC - Enemies of the canteen
<!-- pictures: icon tureen, icon waffle -->

### Added
- The canteen has its own enemies: peas, flies, soup tureens, microwaves, gateaux, menu boards, a cutlery thief and a waffle iron. They behave like their counterparts in the office. ([#35](https://github.com/enr-beck/cubicle-survivors/pull/35))
- A soup tureen leaves a slippery puddle when it breaks. ([#35](https://github.com/enr-beck/cubicle-survivors/pull/35))

### Changed
- Some of the hourly announcements in the canteen are new. ([#35](https://github.com/enr-beck/cubicle-survivors/pull/35))

## [0.1.36] - 2026-12-25 23:35 UTC - Clearer wording for a target

### Changed
- The “Promotion round” target now says “Promote 4 weapons” instead of “at least 4”, because you can’t carry more than four. The target itself is unchanged. ([#36](https://github.com/enr-beck/cubicle-survivors/pull/36))

## [0.1.35] - 2026-12-25 23:31 UTC - Pictures for achievements

### Changed
- Achievements that pay money now each have their own picture instead of the same banknote. Those that unlock a weapon still show the weapon. ([#34](https://github.com/enr-beck/cubicle-survivors/pull/34))

## [0.1.34] - 2026-12-25 23:26 UTC - Title picture of your workplace

### Changed
- The start screen shows the workplace you picked, with its furniture, final boss and enemies. ([#33](https://github.com/enr-beck/cubicle-survivors/pull/33))

## [0.1.33] - 2026-12-25 23:23 UTC - Enemies of the server room
<!-- pictures: icon packet, icon octopus -->

### Added
- The server room has its own enemies: data packets, hard drives, routers, pop-ups, log files, a data octopus and a backup drive. They behave like their counterparts in the office. ([#32](https://github.com/enr-beck/cubicle-survivors/pull/32))
- Virus mail lies in wait in the server room from 11:00. Get too close and it blows up, hitting enemies as well. Take it out first to defuse it. ([#32](https://github.com/enr-beck/cubicle-survivors/pull/32))

### Changed
- Error messages now replace all sticky notes in the server room, and some of the hourly announcements there are new. ([#32](https://github.com/enr-beck/cubicle-survivors/pull/32))

## [0.1.32] - 2026-12-25 23:19 UTC - Your choices on the start screen

### Changed
- The start screen shows character, workplace, workday and performance target in four boxes right above “Clock in”. Tap a box to change that choice. ([#31](https://github.com/enr-beck/cubicle-survivors/pull/31))

## [0.1.31] - 2026-12-25 23:10 UTC - Dishwasher and queue
<!-- pictures: boss dishwasher, boss queue -->

### Added
- The dishwasher is the canteen’s boss at 12:00. It throws plates and lets off steam that leaves slippery puddles. ([#30](https://github.com/enr-beck/cubicle-survivors/pull/30))
- The queue is the canteen’s boss at 15:00. It circles you and gets shorter as it takes damage. ([#30](https://github.com/enr-beck/cubicle-survivors/pull/30))

### Changed
- The dishwasher and the queue count for the same achievements as the printer and the meeting. ([#30](https://github.com/enr-beck/cubicle-survivors/pull/30))

## [0.1.30] - 2026-12-25 23:08 UTC - Performance targets

### Added
- Performance targets: before a workday, stake €100, €250 or €500 on one of five targets, such as at most two weapons or defeating the final boss before 17:45. Hit the target and survive the day to get double back, otherwise the stake is gone. ([#29](https://github.com/enr-beck/cubicle-survivors/pull/29))
- The target and its progress are shown when you level up and in the pause menu. ([#29](https://github.com/enr-beck/cubicle-survivors/pull/29))

## [0.1.29] - 2026-12-25 23:02 UTC - Canteen as a new floor
<!-- pictures: place canteen, boss cook -->

### Added
- The canteen, a third floor with 50% more pay. Winning in the server room unlocks it. ([#28](https://github.com/enr-beck/cubicle-survivors/pull/28))
- In the canteen you and your enemies slip on soup puddles, and rolling trays hit everyone in their lane. ([#28](https://github.com/enr-beck/cubicle-survivors/pull/28))
- The head cook is the canteen’s boss at 17:00. She strikes with her ladle and sends out soup waves with gaps to slip through. ([#28](https://github.com/enr-beck/cubicle-survivors/pull/28))
- The achievement “Clean plate” with €300 for defeating the head cook. ([#28](https://github.com/enr-beck/cubicle-survivors/pull/28))

## [0.1.28] - 2026-12-25 22:53 UTC - “What's new?” in the game

### Added
- “What's new?” on the start screen shows what has changed in each version, in German and English. ([#26](https://github.com/enr-beck/cubicle-survivors/pull/26))

## [0.1.27] - 2026-12-25 22:52 UTC - Notes on a Steam release

### Added
- Notes on a possible Steam release in the backlog: recommended technology, missing features and what Steam requires (for development).

## [0.1.26] - 2026-12-25 22:43 UTC - Changelog with versions

### Added
- This changelog, with one version for every earlier pull request and the first commits (for development).

## [0.1.25] - 2026-12-25 22:41 UTC - New order of unlocks

### Changed
- Weapons are unlocked in a new order: the Rubber Band by promoting a weapon, the Potted Plant by surviving the day in the open-plan office, and the Foam Blaster by dealing with 500 enemies within one minute, but only after the first win against the boss. ([#23](https://github.com/enr-beck/cubicle-survivors/pull/23))
- Characters: Intern, Accountant and Barista only need their starting weapon promoted. All others also need to survive the day with it. ([#23](https://github.com/enr-beck/cubicle-survivors/pull/23))
- The rewards of €100 and €200 for “Career ladder” and “Quitting time” moved to “Paper jam cleared” and “Green thumb”. ([#23](https://github.com/enr-beck/cubicle-survivors/pull/23))
- The new order of the characters changes who is on duty in the daily shift from January 1, 2027. ([#23](https://github.com/enr-beck/cubicle-survivors/pull/23))
- Existing saves keep all weapons and characters. ([#23](https://github.com/enr-beck/cubicle-survivors/pull/23))

## [0.1.24] - 2026-12-25 22:41 UTC - Outfits and floorings

### Added
- Eight outfits to buy with pay in the HR office, from a tie around the head to a crown. They fit every character. ([#22](https://github.com/enr-beck/cubicle-survivors/pull/22))
- Five floorings to buy, such as parquet, lawn and a play mat. Bought once, they can be laid on each floor separately. ([#22](https://github.com/enr-beck/cubicle-survivors/pull/22))
- Outfits and floorings only change the look, so they also show in the daily shift. ([#22](https://github.com/enr-beck/cubicle-survivors/pull/22))

## [0.1.23] - 2026-12-25 22:40 UTC - HR office with four areas

### Changed
- The HR office is split into four areas: team, workday, shop and achievements. The areas and “Clock in” stay visible while scrolling, and the current selection is shown above “Clock in”. ([#21](https://github.com/enr-beck/cubicle-survivors/pull/21))

## [0.1.22] - 2026-12-25 22:31 UTC - Balanced janitor and intern

### Changed
- Janitor: 130 instead of 150 health, and no longer takes less damage. ([#19](https://github.com/enr-beck/cubicle-survivors/pull/19))
- Intern: 85 instead of 75 health, and 10% more experience. ([#19](https://github.com/enr-beck/cubicle-survivors/pull/19))

## [0.1.21] - 2026-12-25 22:30 UTC - Achievement for the server room

### Added
- New achievement “Update postponed” for a win in the server room, with a reward of €250. Earlier wins there were not recorded and do not count. ([#18](https://github.com/enr-beck/cubicle-survivors/pull/18))

### Changed
- Floors are described as data, in preparation for the canteen (for development). ([#18](https://github.com/enr-beck/cubicle-survivors/pull/18))

## [0.1.20] - 2026-12-25 22:29 UTC - Weapons and gear side by side

### Changed
- Weapons and gear are shown in two labelled groups at the bottom left: weapons square and light, gear round and turquoise. ([#20](https://github.com/enr-beck/cubicle-survivors/pull/20))

## [0.1.19] - 2026-12-25 22:24 UTC - Foam blaster
<!-- pictures: character student, icon blaster -->

### Added
- New weapon **Foam Blaster**: fires bursts in the walking direction, and the darts bounce on to other enemies. With the new gear Spare Magazine it can be promoted to the Foam Minigun. ([#16](https://github.com/enr-beck/cubicle-survivors/pull/16))
- New character Working student, who starts with the Foam Blaster. ([#16](https://github.com/enr-beck/cubicle-survivors/pull/16))
- New achievement “Rush hour” (500 enemies within one minute) unlocks Foam Blaster and Spare Magazine. Both appear in the daily shift from January 1, 2027. ([#16](https://github.com/enr-beck/cubicle-survivors/pull/16))

### Changed
- The achievement “Company outing” now also needs the Working student. Whoever has it keeps it. ([#16](https://github.com/enr-beck/cubicle-survivors/pull/16))

## [0.1.18] - 2026-12-25 22:02 UTC - Server cabinet and hacker
<!-- pictures: boss cabinet, boss hacker -->

### Added
- Two bosses of its own for the server room: the **Server Cabinet** (12:00) puts cables under power, the **Hacker** (15:00) teleports and swaps the controls. They replace printer and meeting there and count for the same achievements. ([#17](https://github.com/enr-beck/cubicle-survivors/pull/17))

## [0.1.17] - 2026-12-25 21:55 UTC - Paper clip thief and copier
<!-- pictures: icon thief, icon copier -->

### Added
- **Paper clip thief** (from 12:00): collects experience from the floor and runs away with it. Defeating them returns it double. ([#15](https://github.com/enr-beck/cubicle-survivors/pull/15))
- **Copier** (from 13:00): makes grey copies of enemies nearby, at most six at a time. They disappear when the copier is defeated. ([#15](https://github.com/enr-beck/cubicle-survivors/pull/15))

## [0.1.16] - 2026-12-25 21:36 UTC - Plan for the canteen

### Added
- Plan for the canteen as the third floor (for development). ([#14](https://github.com/enr-beck/cubicle-survivors/pull/14))

## [0.1.15] - 2026-12-25 20:54 UTC - Better readable texts

### Added
- Browser tests with Playwright in desktop and phone size, including a check that all texts are readable (for development). ([#13](https://github.com/enr-beck/cubicle-survivors/pull/13))

### Changed
- A new version is only published once all checks have passed (for development). ([#13](https://github.com/enr-beck/cubicle-survivors/pull/13))

### Fixed
- The result of the daily shift no longer gets cut off when the text is long. ([#13](https://github.com/enr-beck/cubicle-survivors/pull/13))
- On phones, labels no longer stick out of their column, and level and kills no longer run under the clock. ([#13](https://github.com/enr-beck/cubicle-survivors/pull/13))
- White text on red has more contrast. ([#13](https://github.com/enr-beck/cubicle-survivors/pull/13))

## [0.1.14] - 2026-12-25 20:40 UTC - Weapons to unlock

### Added
- Two achievements that unlock weapons: “Bulk processing” (300 enemies in one run) for the Office Chair and “Meeting adjourned” (defeat the meeting) for the Mass Email. ([#12](https://github.com/enr-beck/cubicle-survivors/pull/12))

### Changed
- Office Chair and Mass Email are no longer available from the start. Existing saves keep both. ([#12](https://github.com/enr-beck/cubicle-survivors/pull/12))
- While one of these two weapons is locked, enemies are 20% weaker for each of them, so the first runs do not get harder. The daily shift is unchanged. ([#12](https://github.com/enr-beck/cubicle-survivors/pull/12))

## [0.1.13] - 2026-12-25 20:38 UTC - Idea for the foam blaster

### Added
- The foam blaster is documented as an idea for a new weapon (for development). ([#11](https://github.com/enr-beck/cubicle-survivors/pull/11))

## [0.1.12] - 2026-12-25 20:34 UTC - Separate planning files

### Changed
- `IDEAS.md` is split into `planning/backlog.md` and `planning/decisions.md` (for development). ([#10](https://github.com/enr-beck/cubicle-survivors/pull/10))

## [0.1.11] - 2026-12-25 20:30 UTC - Ideas for enemies, bosses and weapons

### Added
- Ideas for new enemies, bosses and weapons are documented (for development). ([#9](https://github.com/enr-beck/cubicle-survivors/pull/9))

## [0.1.10] - 2026-12-25 20:12 UTC - Five new characters
<!-- pictures: character accountant, character barista -->

### Added
- Five new characters: Accountant (Hole Punch), Barista (Spilled Coffee), Department head (Laser Pointer), Apprentice (Rubber Band) and Gardener (Potted Plant). They appear in the daily shift from January 1, 2027. ([#8](https://github.com/enr-beck/cubicle-survivors/pull/8))
- New achievement “Company outing” for a win with all nine characters. ([#8](https://github.com/enr-beck/cubicle-survivors/pull/8))
- Character cards show bonuses and drawbacks as numbers. ([#8](https://github.com/enr-beck/cubicle-survivors/pull/8))

### Changed
- Characters are unlocked by tasks with their starting weapon instead of money. Characters already bought stay unlocked. ([#8](https://github.com/enr-beck/cubicle-survivors/pull/8))

## [0.1.9] - 2026-12-25 20:01 UTC - Installable and offline

### Added
- The game can be installed as an app and then also runs offline. A new version never interrupts a running game. ([#7](https://github.com/enr-beck/cubicle-survivors/pull/7))

### Changed
- The fonts are part of the game and no longer come from Google Fonts. ([#7](https://github.com/enr-beck/cubicle-survivors/pull/7))

## [0.1.8] - 2026-12-25 19:59 UTC - Progress bar with bosses

### Added
- A progress bar below the clock shows how far the workday is and when the three bosses appear. During overtime it runs to the next boss. ([#6](https://github.com/enr-beck/cubicle-survivors/pull/6))

## [0.1.7] - 2026-12-25 19:55 UTC - Eyes in the right place

### Fixed
- During a power cut, the glowing eyes sit exactly on the eyes of the enemies, in their real size. ([#5](https://github.com/enr-beck/cubicle-survivors/pull/5))

## [0.1.6] - 2026-12-25 19:35 UTC - English and a new name

### Added
- The game is available in English. **DE** and **EN** on the start screen switch the language, and the choice is saved. ([#4](https://github.com/enr-beck/cubicle-survivors/pull/4))

### Changed
- The game is now called “Feierabend: Cubicle Survivors” everywhere. ([#4](https://github.com/enr-beck/cubicle-survivors/pull/4))

## [0.1.5] - 2026-12-25 19:05 UTC - Playable online

### Added
- The game is published on GitHub Pages: <https://enr-beck.github.io/cubicle-survivors/>. ([#3](https://github.com/enr-beck/cubicle-survivors/pull/3))

### Changed
- HTML, CSS and JavaScript are separate files, the JavaScript is split into ES modules, and Vite builds the page. Opening `index.html` with a double click no longer works, use `npm run dev` instead (for development). ([#3](https://github.com/enr-beck/cubicle-survivors/pull/3))

## [0.1.4] - 2026-12-25 18:53 UTC - Rules and checks for development

### Added
- `CLAUDE.md` with the rules for working on the game, and a CI that checks the game rules on every push (for development). ([#2](https://github.com/enr-beck/cubicle-survivors/pull/2))

## [0.1.3] - 2026-12-25 18:47 UTC - New names for save data

### Changed
- File names and identifiers in the code are in English (for development). ([#1](https://github.com/enr-beck/cubicle-survivors/pull/1))
- Saved games are stored under `cubicle-survivors-*`. Older saves are taken over automatically, and the old copy stays untouched. ([#1](https://github.com/enr-beck/cubicle-survivors/pull/1))
- Events and upgrade offers of the daily shift changed once because of the renaming. ([#1](https://github.com/enr-beck/cubicle-survivors/pull/1))

## [0.1.2] - 2026-12-25 18:33 UTC - Checks and a test bot

### Added
- Checks for the game rules, and a bot that plays workdays to measure the difficulty (for development).

## [0.1.1] - 2026-12-25 18:33 UTC - Ideas and decisions written down

### Added
- Ideas, decisions and reference values for the difficulty are documented (for development).

## [0.1.0] - 2026-12-25 18:23 UTC - First version
<!-- pictures: character hero, place office -->

### Added
- **First version:** a survivors game set in an office, for the browser. One workday lasts eight minutes, with a boss at 12:00, 15:00 and 17:00 and overtime afterwards.
- Four characters, nine weapons with one promotion each, matching gear, and two floors: open-plan office and server room.
- Three kinds of workday, random events, achievements and the office shop with permanent upgrades.
- Daily shift with the same conditions for everyone and a result to copy.
- Keyboard and touch controls.
