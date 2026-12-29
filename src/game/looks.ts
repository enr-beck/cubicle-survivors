/* Buying, earning and selecting outfits, floor coverings, companions, chairs, gilding and titles, and mementos of bosses. */
import { GOLD, LOOKS, MEMENTOS } from '../data/looks.ts';
import { TIERS } from '../data/materials.ts';
import { S } from '../save.ts';
import { tierOf, variantOf } from './variants.js';

const ALL = Object.assign({}, ...Object.values(LOOKS));
/* What comes with an achievement belongs to everyone who has it, so nothing about it is saved */
export const ownsLook = (id) =>
  !id || (ALL[id].by ? S.achievements.includes(ALL[id].by) : S.looks.owned.includes(id));

/* What the achievement brings besides money, as [kind, id], or undefined */
export function lookFrom(achievement) {
  for (const kind in LOOKS)
    for (const id in LOOKS[kind]) if (LOOKS[kind][id].by === achievement) return [kind, id];
  for (const id in MEMENTOS) if (MEMENTOS[id] === achievement) return ['memento', id];
}

export const ownsMemento = (id) => S.achievements.includes(MEMENTOS[id]);

/* What is being worn or lies at the selected workplace, empty means: nothing special */
export const currentLook = (kind) =>
  (kind === 'floor' ? S.looks.floors[S.place] : S.looks[kind]) || '';

/* Selects something and buys it first if necessary. The floor covering applies to the selected workplace,
   but is only bought once. Returns 'bought', 'chosen' or null,
   without enough money or the achievement. */
export function pickLook(kind, id) {
  const buy = !ownsLook(id);
  if (buy) {
    const { p, by } = LOOKS[kind][id];
    if (by || S.money < p) return null;
    S.money -= p;
    S.looks.owned.push(id);
  }
  if (kind === 'floor') S.looks.floors[S.place] = id;
  else S.looks[kind] = id;
  return buy ? 'bought' : 'chosen';
}

/* Drawing of what the player sits on during the dodge roll */
export const rollingChair = () => LOOKS.chair[S.looks.chair]?.k || 'rollchair';

/* Gold only shows on the starting weapon at the highest tier, so never in the daily shift */
export const isGolden = (weapon, tier = tierOf(weapon)) =>
  tier === TIERS.length && !!S.looks.gilding;
export const hasGoldenShots = (weapon) =>
  isGolden(weapon) && !!LOOKS.gilding[S.looks.gilding].shots;

/* Colour in which a weapon is drawn: gold, that of its variant or undefined for the original */
export const weaponTint = (weapon) => (isGolden(weapon) ? GOLD.tint : variantOf(weapon).c);
/* The same for what it shoots */
export const shotTint = (weapon) => (hasGoldenShots(weapon) ? GOLD.tint : variantOf(weapon).c);
/* Colour for lines and areas of a weapon */
export const shotColor = (weapon, color) => (hasGoldenShots(weapon) ? GOLD.color : color);
