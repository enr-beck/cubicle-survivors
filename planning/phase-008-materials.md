# Phase 008: Materials and tiers for starting weapons

**Status:** commissioned by Enrico on 2026-12-27. All four steps are built. The idea is Enrico's (2026-12-27), modelled on Soulstone Survivors: collect materials on the floors and strengthen the starting weapons with them. Enrico agreed to the direction on the same day ("we can still change it later"). All names and values are suggestions by Claude, measurements are in [decisions.md](decisions.md).

The [workshop](phase-006-workshop.md) changes **how** a weapon plays, materials make it **stronger**. Both work together: a tier applies to the original and to both variants.

## Confirmed direction
- **Only your own starting weapon:** If another character finds the weapon during a run, it has no tier. So every character is worth playing.
- **Losing keeps the material:** What you have collected is yours at once.
- **Material comes from bosses and find spots,** not from ordinary enemies.
- **Daily shift:** no tiers and no materials there, so the leaderboard stays fair.

## Materials
| Floor | Material (German) | Needed in total |
|---|---|---|
| Open-plan office | Paper clips (Büroklammern) | 315 |
| Server room | Copper cable (Kupferkabel) | 295 |
| Canteen | Stainless steel (Edelstahl) | 265 |
| Mail room | Parcel tape (Paketband) | 195 |
| Archive | Sealing wax (Siegelwachs) | 160 |
| Executive floor | Gold leaf (Blattgold) | 150 |
| Car park | Motor oil (Motoröl) | 140 |
| All floors, final bosses from stress 3 | Golden stamps (Goldene Stempel) | 57 |

A won day brings 10 of the floor's material:

| Source | Amount |
|---|---|
| Find spots at 10:30, 13:30 and 16:30 | 1, 2 and 3 |
| Bosses at 12:00, 15:00 and 17:00 | 1, 1 and 2 |

- **Find spot:** a marked circle 400 to 700 pixels away, with an arrow at the edge of the screen. Standing in it for 2.5 seconds in total collects the material, leaving it keeps the progress. It disappears after 45 seconds, at the latest at 17:00. It must be reachable and never lie in furniture, on a lane or on a belt.
- **Rising amounts:** so that quitting after the first find spot is not the fastest way.
- **Golden stamps:** 1 from the final boss at stress 3 to 5, 2 from stress 6 (with step 4).
- **Second boss at stress 4 and up:** brings nothing extra.
- **Not in the boss marathon and in overtime.** Tiers count in the marathon, like shop purchases.

## Tiers
| Tier | Effect | Price |
|---|---|---|
| I | 15% more damage | 10 of the first material |
| II | 30% more damage in total, pauses 10% shorter (coffee mugs: circle 10% faster) | 15 each of both |
| III | additionally the effect of its own below | 20 each of both, 3 golden stamps |

One weapon needs 80 material, so about 8 wins. All 19 need about 152 and are meant as a long-term goal. The factors apply to all levels including the promotion and are multiplied with those of the variant.

| Weapon | First material | Second material | Effect of tier III |
|---|---|---|---|
| Stapler | Paper clips | Copper cable | Every tenth staple pins an enemy down for 1.5 seconds. Bosses take double damage from it instead. |
| Coffee Mugs | Paper clips | Stainless steel | Every 8 seconds the mugs swing out once, 60% further. |
| Hole Punch | Paper clips | Parcel tape | Whoever is defeated by confetti bursts into six new scraps, at most three times per second. |
| Spilled Coffee | Paper clips | Stainless steel | Whoever is defeated in a puddle leaves a small one for 2 seconds, at most six at a time. |
| Office Chair | Copper cable | Parcel tape | Every bounce adds 20% damage until the chair is gone. |
| Mass Email | Copper cable | Sealing wax | "Reply all": every fifth wave is followed by a second one with half the damage. |
| Laser Pointer | Copper cable | Gold leaf | Dazzles: every 5 seconds, enemies hit by the beam are confused for 1 second. |
| Rubber Band | Paper clips | Copper cable | The last jump deals triple damage. |
| Potted Plant | Stainless steel | Parcel tape | Every tenth enemy it eats heals 1 health. |
| Foam Blaster | Gold leaf | Motor oil | Every fourth burst has twice the darts, promoted every fourth shot. |
| Briefcase | Sealing wax | Gold leaf | Every enemy hit on the way out adds 5% damage on the way back, 60% at most. |
| Sticky Notes | Sealing wax | Motor oil | A burst that defeats someone sends one new note to a neighbour. Those don't spread again. |
| Fan | Parcel tape | Motor oil | Every fourth gust freezes for half a second. The air conditioning freezes for 1.5 seconds. |
| Rubber Duck | Copper cable | Stainless steel | Every fifth squeak has 1.8 times the radius. |
| Graphics Pen | Parcel tape | Sealing wax | Every tenth hit of the trail deals triple damage and the trail flashes white. |
| Mop | Paper clips | Stainless steel | Every fourth swing goes all the way round. The floor polisher always does, its wet floor lasts 4 seconds. |
| Desk Bell | Stainless steel | Gold leaf | The bells of every third throw strike once more. |
| Syringe | Paper clips | Stainless steel | Every sixth throw is a booster with double the damage and four times the healing. |
| Flashlight | Copper cable | Motor oil | Every eighth hit is the high beam, which reaches 1.6 times as far and deals double damage. |

- **Needed by floor:** The first floor's material is needed most, the last floor's least (Enrico, 2026-12-27). The first material of a weapon comes from the earlier floor.
- **First material early:** The four weapons everyone has from the beginning start with paper clips, so tier I is possible from the first floor.
- **Bosses** are neither pinned, confused nor frozen, as with the existing status effects.

## Stress 6 to 8
They follow the existing five levels: the drawbacks add up, a win at the highest open level opens the next one, 10% more pay each. They change what happens instead of only adding health.

| Level | Name (German) | Drawback |
|---|---|---|
| 6 | Overachievers (Streber) | Every minute an elite enemy with a golden rim: a normal one of that hour with 8 times the health and twice the damage that makes everyone around it hurry. It drops 1 material. |
| 7 | One of those days (So ein Tag) | Twice as many waves of enemies and 30% more damage. The plan had twice as many events, but those help the player. |
| 8 | Final warning (Letzte Abmahnung) | Below 75% health, every boss has an extra attack: a ring of dismissal letters with gaps, announced a second before. Enemies deal another 20% more damage. |

The ring is one shared attack for all bosses, so none of them needs its own.

## Difficulty
- **Without purchases nothing changes.** The targets of the floors stay as they are.
- **The normal day** is already easy with all shop upgrades, the tiers change little about that. The challenge for them is stress.
- **A single tier III** should help about equally with every weapon: 10 to 15 percentage points more wins than without a tier, on the normal day in the open-plan office without purchases.
- **Stress 8** with all upgrades and tier III should be about as hard as stress 5 with all upgrades is today. If the tiers alone make stress 5 only a little easier, the new levels get weaker or fewer.
- **Bot:** It has to learn to walk to find spots, otherwise it neither collects material nor takes the risk. Effects that need aiming are judged by Enrico.

## Technical side
- **Data:** `MATERIALS` and `TIERS` in `src/data/`, the material of a floor in `PLACES`, levels 6 to 8 in `STRESS`.
- **Values:** `weaponLevel` in `src/game/variants.js` also applies the tier, so level-up cards, sidebar and pause screen are right by themselves.
- **Save:** amount per material and tier per weapon, saved when collecting. Unknown values are discarded.
- **Place:** Team tab, next to the variants of the workshop. Tiers need no win with the character, unlike variants. Material is shown there and during the run.
- **Checks:** prices payable from reachable floors, nothing in the daily shift, no tier for other characters, find spots reachable on every floor, a run with every tier III, all texts in four languages. Browser tests in desktop and phone size and with the controller.

## Pull requests
1. **Materials (done):** find spots, bosses, display, saving, bot.
2. **Tiers I and II (done)** for all weapons, with the selection in the HR office.
3. **Tier III (done),** the effects, measured one by one.
4. **Stress 6 to 8 (done),** measured with everything before.
