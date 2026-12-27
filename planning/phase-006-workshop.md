# Phase 006: Workshop for starting weapons

**Status:** done. Enrico commissioned the workshop on 2026-12-26 and confirmed this plan on the same day. Names, values, prices and rules below are suggestions by Claude.

In the workshop you rebuild the starting weapon of your character. Every weapon gets two variants that play differently but are about as strong as the original.

## Rules
- **Different, not stronger:** With all upgrades the game is easy enough already, see [decisions.md](decisions.md#earlier-measurements). A variant should win about as often as the original.
- **Opening the workshop:** per character, by surviving a day with them. The save already remembers this (`winners`), so existing wins count.
- **Price:** €300 per variant, €9,000 for all 30. Afterwards you can switch for free, also back to the original.
- **Only your own starting weapon:** If another character picks the same weapon during a run, it is the original.
- **The whole run:** A variant changes all levels including the promotion. Gear, promotion, status effects and unlocks stay the same.
- **Daily shift:** always the original, like all purchases. Workdays and the boss marathon use the variant.
- **Place:** HR office, Team tab, below the characters. It shows the original and both variants for the selected character, with what gets better in green and worse in red.
- **Looks:** the picture of the weapon in another colour, larger or smaller projectiles where the size changes.
- **Not included:** variants of promotions, combining several modifications, a new achievement.

## Variants
The values are factors on every level, "+" and "−" are added. They are measured with the bot, see [decisions.md](decisions.md#workshop).

| Weapon | Variant | How it plays | Starting values |
|---|---|---|---|
| Stapler | Heavy-Duty Stapler (Blockhefter) | slow, but goes through whole rows | damage ×2.2, pause ×2, pierces +2 |
| | Plier Stapler (Klammeraffe) | fires fast with weak staples | damage ×0.58, pause ×0.6 |
| Coffee Mugs | Espresso Cups (Espressotassen) | tight, fast ring | cups +1, radius ×0.85, speed ×1.5 |
| | Jumbo Mugs (Literbecher) | wide, slow ring with heavy hits | cups −1, radius ×1.25, speed ×0.6, damage ×1.2 |
| Hole Punch | Single-Hole Punch (Einzellocher) | narrow, far jet, needs aiming | confetti ×0.6, damage ×1.5, spread ×0.3, range ×1.5 |
| | Confetti Cannon (Konfettikanone) | fires all around, no aiming | confetti ×1.2 in a circle, pause ×1.5 |
| Spilled Coffee | Ristretto (Ristretto) | small puddles that burn hard | radius ×0.8, damage ×2.6 |
| | Filter Coffee (Filterkaffee) | large, weak puddles that stay longer | radius ×1.35, damage ×0.65, duration ×1.2 |
| Office Chair | Rolling Stool (Rollhocker) | small, fast, bounces often | size ×0.7, speed ×1.4, bounces +2, damage ×0.85 |
| | Wing Chair (Ohrensessel) | large and slow, clears a lane | size ×1.5, speed ×0.65, bounces −1, damage ×1.2 |
| Mass Email | Urgent Email (Eilmeldung) | small waves in quick succession | radius ×0.8, damage ×0.85, pause ×0.55 |
| | Newsletter (Newsletter) | rare, but reaches everyone | radius ×1.3, damage ×1.4, pause ×1.7 |
| Laser Pointer | Pointer Stick (Zeigestock) | short, strong beam | reach ×0.65, damage ×1.7 |
| | Cross-Line Laser (Kreuzlinienlaser) | twice the beams, each weaker | beams ×2, damage ×0.48 |
| Rubber Band | Canning Ring (Einmachgummi) | few jumps, hard hits | jumps −1, damage ×1.45, pause ×1.2 |
| | Hair Tie (Haargummi) | jumps through the whole crowd | jumps +3, damage ×0.7 |
| Potted Plant | Cactus (Kaktus) | stings everything right next to it | targets +3, reach ×0.75, damage ×0.8 |
| | Ivy (Efeu) | reaches far, bites fewer at once | targets −1, reach ×1.3, damage ×1.1 |
| Foam Blaster | Precision Blaster (Präzisionsblaster) | aims at the nearest enemy by itself, shorter bursts | darts ×0.6, damage ×1.15 |
| | Bouncy Blaster (Flummi-Blaster) | darts bounce between enemies for a long time | bounces +2, damage ×0.7 |
| Briefcase | Hard-Shell Case (Hartschalenkoffer) | heavy and short | size ×1.3, reach ×0.7, damage ×1.5, pause ×1.2 |
| | Laptop Bag (Laptoptasche) | light, far and frequent | size ×0.85, reach ×1.3, damage ×0.57, pause ×0.7 |
| Sticky Notes | Flip Chart Sheets (Flipchart-Bögen) | rare, large bursts | radius ×1.4, damage ×1.25, pause ×1.7 |
| | Page Flags (Seitenmarker) | many small ones that burst sooner | notes ×1.5, radius ×0.75, damage ×0.7, fuse ×0.6 |
| Fan | Handheld Fan (Handventilator) | constant weak breeze | pause ×0.5, damage ×0.48, push ×0.5, reach ×0.8 |
| | Wind Machine (Windmaschine) | rare gusts that sweep the room clear | push ×1.6, reach ×1.15, damage ×1.1, pause ×1.6 |
| Rubber Duck | Ducklings (Entenküken) | twice as many, small and weak | ducks ×2, damage ×0.55, radius ×0.8 |
| | Giant Duck (Riesenente) | squeaks rarely, but mightily | damage ×1.6, pause ×1.5, radius ×1.3 |
| Graphics Pen | Fineliner (Fineliner) | thin line that really hurts | damage ×1.45, width ×0.65 |
| | Broad Brush (Breitpinsel) | wide trail that dries sooner | damage ×0.8, width ×1.45, duration ×0.85 |

Counts are rounded and never drop below one, bounces not below zero.

## Technical side
- **Data:** `VARIANTS` next to the weapons, with factors per field. One function in `src/state.js` returns the current values of a weapon. Attacks, drawing, level-up cards, sidebar and pause screen read from it instead of from `WEAP` directly, so all numbers in the game are right by themselves.
- **New behaviour** only where factors are not enough: spread, range and circle for the hole punch, size for staples and mugs, speed for the office chair, fuse for the sticky notes, aiming for the foam blaster.
- **Save:** variants bought and the one chosen per character. Unknown values are discarded.

## Pull requests
1. **Workshop with the first four weapons (done):** stapler, coffee mugs, hole punch and spilled coffee, together with the selection, saving, prices and checks. Characters without variants yet show no workshop.
2. **The other nine weapons (done).**

## Difficulty
- **Target:** at most 8 percentage points more or less often than the original, with the same character, on the normal day in the open-plan office without purchases.
- **Measuring:** `tests/simulation.js` gets `--variant`. 60 runs per variant at first, 160 for those that stand out and after every adjustment. The original is measured at the same time.
- **Order:** The difficulty of the floors is being measured right now and may change. Final measurements start once that is on `main`.
- **Limits of the bot:** It does not aim the hole punch or the foam blaster like a human. There Enrico's impression counts more than the number.

## Checks
- **`tests/check.js`:** every weapon has two variants with texts in all languages, buying and switching, locked without a win, the original in the daily shift and for other characters, no invalid values at any level, a run with every variant.
- **Browser:** Team tab in desktop and phone size, with the controller too, and every variant once in the game.
