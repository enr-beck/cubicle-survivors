# Phase 001: Canteen

**Status:** done. This document stays as a description, measurements and decisions are in [decisions.md](decisions.md).

The canteen becomes the third floor. You slip on puddles of soup, dodge rolling trays and meet the head cook at 17:00.

## Decisions
- **Unlocking:** by winning in the server room (Enrico, 2026-12-25). Since the first pull request there is an achievement for this, "Update postponed". The game did not store earlier wins there, so they have to be repeated.
- **Difficulty and pay:** slightly harder than the server room, 50% more pay than in the open-plan office (Enrico, 2026-12-25).
- **Scope:** besides the head cook, two bosses of its own at 12:00 and 15:00, and originally two enemies of its own, by now eight (Enrico, 2026-12-25).

## Firmly planned
- **Daily shift:** The canteen appears from 1 January 2027. Earlier days keep their floor. After that, the open-plan office comes up on about half of the days, server room and canteen on a quarter each. For this, the same random number is split differently and no additional one is drawn, otherwise other values of the day would change. Like the server room, the canteen is playable there even if it is still locked.
- **The office stays the same:** The daily schedule and values of the other floors do not change.
- **Achievements for the open-plan office** such as "Team spirit" and "Company outing" still only count there. The mass email is still unlocked through the meeting, so not in the canteen.

## Surroundings
Everything here also hits enemies, so you can use the surroundings to your advantage, just like the cables in the server room.

- **Furniture:** long dining tables in rows with wide aisles, plus tray carts and a few plants. Light tiled floor, so that it stands out from both other floors.
- **Puddles of soup:** Anyone who walks into one keeps sliding in their direction and can hardly steer, but takes no damage. Enemies slide too. They must look different from the player's coffee puddles, which hurt enemies.
- **Rolling trays:** They travel on fixed lanes between the tables, marked on the floor. Clattering and blinking announce them. They hurt the player and enemies and push both away.
- **Phone:** Sliding with touch feels different from sliding with keys. Both controls are tried out before the strength is settled.

## Head cook (17:00)
She takes the place of the boss, and defeating her ends the day. ID in the code: `cook`.

- **Ladle strike:** A circle on the floor shows where the ladle will hit. Afterwards a puddle of soup stays there.
- **Soup wave:** A ring runs outwards from her, with gaps to slip through. It leaves some puddles behind.
- **Dumplings:** As a third attack, dumplings fly in a circle and fanned out at the player.
- **Health:** 20,000, slightly more than the forced update (18,000).

## Other bosses and enemies
| Who | When | Behaviour |
|---|---|---|
| Dishwasher | 12:00 instead of the printer | throws plates in a fan and in a circle, then stands still and, after a warning, blows out steam that leaves puddles |
| Queue | 15:00 instead of the meeting | a chain of hungry colleagues that moves like a snake, encircles the player, lunges forward and throws plates. Damage to the guests partly goes to the head, the less health, the shorter it gets |

Its own enemies replace existing ones instead of being added on top. Enrico wants every floor to have its own (2026-12-25), so every normal enemy gets a counterpart in the canteen. Values and behaviour stay as in the original, only the soup tureen additionally leaves a puddle. The consultant and the chatty colleague are colleagues and appear everywhere.

| In the office | In the canteen |
|---|---|
| Sticky note | Pea |
| Email | Fly |
| Binder | Soup tureen |
| Phone | Microwave |
| Calendar | Cake, falls apart into pieces |
| Spreadsheet | Menu board |
| Paper clip thief | Cutlery thief |
| Copier | Waffle iron |

They inherit from the original like the enemies in the server room, see "Enemies in the server room" in [decisions.md](decisions.md).

## Difficulty
- **Target:** The server room now has bosses of its own, after which its old measurement (8 of 24) no longer applies. With them, the smart bot won 108 of 200 runs. In the canteen it should win about 5 to 10 percentage points less often, so 44 to 49% of the runs. The server room is measured once more before balancing.
- **Bot:** It dodges the ladle strike, but sees neither cables nor trays, puddles or the soup wave. So it does worse than a human, what counts is the comparison. Enrico has to give the final impression by playing.
- **Cross-check:** The open-plan office and server room are measured again after every pull request that changes shared code.

## Pull requests
Every state of `main` goes live immediately. So the canteen can only be selected once a whole day in it is playable.

1. **Floors as data:** Bosses, final boss, floor, surroundings, unlock condition and texts come from `PLACES` and `src/lang/` for each floor. Furniture and floor are in `LAYOUTS` (`map.js`) and `FLOORS` (`render.js`). Plus the achievement "Update postponed" for winning in the server room. Nothing else changes in the game.
2. **Canteen playable:** surroundings, head cook, selection in the HR office, sound and texts in both languages. For now, printer and meeting come at 12:00 and 15:00.
3. **Its own bosses:** dishwasher and queue, then the first measurement.
4. **Its own enemies:** the eight counterparts from the table above, then the second measurement.
5. **Completion:** balancing towards the target, start date for the daily shift. Measurements move to [decisions.md](decisions.md).

**Order with other work:** Pull request 1 starts as soon as "Server cabinet and hacker" is merged, because the same places for the bosses are created there (done). Balancing only happens once characters, paper clip thief, copier and foam blaster are merged too.

## Checks
- **`tests/check.js`:**
  - unlocking and loading old saves
  - unchanged daily shifts before the start date
  - sliding, and trays that hit the player and enemies
  - victory over the head cook
  - bosses in the progress bar
  - a whole day with the bot
- **`tests/simulation.js`:** add `--place canteen`.
- **Browser:** floor selection with three entries in desktop and phone size.
