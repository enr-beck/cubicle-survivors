/* Buying, earning and selecting outfits, floor coverings, companions, chairs, gilding and titles, and mementos of bosses. */
import { GOLD, LOOKS, MEMENTOS } from '../data/looks.ts';
import { EI } from '../data/weapons.ts';
import { TIERS } from '../data/materials.ts';
import { S } from '../save.ts';
import { tierOf, variantOf } from './variants.ts';
import type { AchievementId, Look, LookId, LookKind, MementoId, WeaponId } from '../types.ts';

const ALL: Record<LookId, Look> = Object.assign({}, ...Object.values(LOOKS));
/* What comes with an achievement belongs to everyone who has it, so nothing about it is saved */
export const ownsLook = (id: LookId | '') =>
  !id || (ALL[id].by ? S.achievements.includes(ALL[id].by!) : S.looks.owned.includes(id));

/* What the achievement brings besides money, as [kind, id], or undefined */
export function lookFrom(achievement: AchievementId): [LookKind | 'memento', string] | undefined {
  for (const kind of Object.keys(LOOKS)) {
    const looks: Record<string, Look> = LOOKS[kind];
    for (const id in looks) if (looks[id]!.by === achievement) return [kind, id];
  }
  for (const id of Object.keys(MEMENTOS)) if (MEMENTOS[id] === achievement) return ['memento', id];
}

export const ownsMemento = (id: MementoId) => S.achievements.includes(MEMENTOS[id]);

/* What is being worn or lies at the selected workplace, empty means: nothing special */
export const currentLook = (kind: LookKind) =>
  (kind === 'floor' ? S.looks.floors[S.place] : S.looks[kind]) || '';

/* Selects something and buys it first if necessary. The floor covering applies to the selected workplace,
   but is only bought once. Returns 'bought', 'chosen' or null,
   without enough money or the achievement. */
export function pickLook(kind: LookKind, id: LookId | '') {
  const buy = !ownsLook(id);
  if (buy) {
    const { p, by } = ALL[id as LookId];
    if (by || S.money < p!) return null;
    S.money -= p!;
    S.looks.owned.push(id as LookId);
  }
  if (kind === 'floor') S.looks.floors[S.place] = id as LookId<'floor'>;
  else (S.looks as Record<string, unknown>)[kind] = id;
  return buy ? 'bought' : 'chosen';
}

/* Drawing of what the player sits on during the dodge roll */
export const rollingChair = () =>
  (LOOKS.chair as Partial<Record<string, Look>>)[S.looks.chair]?.k || 'rollchair';

/* Gold only shows on the starting weapon at the highest tier, so never in the daily shift */
export const isGolden = (weapon: WeaponId, tier = tierOf(weapon)) =>
  tier === TIERS.length && !!S.looks.gilding;
export const hasGoldenShots = (weapon: WeaponId) =>
  isGolden(weapon) && !!LOOKS.gilding[S.looks.gilding as LookId<'gilding'>].shots;

/* Colour in which a weapon is drawn: gold or undefined for its own colours. Variants share the drawing of the
   super weapon, so that one gets the colour of the variant. */
export const weaponTint = (weapon: WeaponId, evolved = false) =>
  isGolden(weapon) ? GOLD.tint : evolved && EI[weapon] ? variantOf(weapon).c : undefined;
/* The same for what it shoots */
export const shotTint = (weapon: WeaponId) => (hasGoldenShots(weapon) ? GOLD.tint : undefined);
/* Drawing of what a weapon shoots, original is that without a variant */
export const shotDrawing = (weapon: WeaponId, original: string) =>
  variantOf(weapon).shot || original;
/* Colour for lines and areas of a weapon */
export const shotColor = <T extends string | undefined>(weapon: WeaponId, color: T) =>
  hasGoldenShots(weapon) ? GOLD.color : color;
