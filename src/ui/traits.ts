/* Bonuses and penalties as text: in general and for the characters, calculated from the game data. */
import type { Texts } from '../lang/de.ts';
import { texts, formatNumber } from '../i18n.ts';
import { STATUS, VARIANTS, WEAP } from '../data/weapons.ts';
import { TIERS } from '../data/materials.ts';
import { weaponLevel } from '../game/variants.ts';
import { CHARACTERS, SLOTS } from '../data/career.ts';
import type {
  Character,
  CharacterId,
  Status,
  StatusId,
  Variant,
  VariantId,
  WeaponField,
  WeaponId,
} from '../types.ts';

export type TraitId = keyof Texts['traits'];
export interface Bonus {
  text: string;
  good: boolean;
}

export const signed = (n: number) => (n < 0 ? '−' : '+') + formatNumber(Math.abs(n));
export const percent = (f: number) => Math.round((f - 1) * 100);
/* Fields where a smaller value is better */
const LESS_IS_BETTER: TraitId[] = ['cd', 'armor', 'roll', 'foeSlow'];
export const isGood = (field: TraitId, n: number) => n > 0 !== LESS_IS_BETTER.includes(field);

/* Turns { field: value } into texts with signs. Whatever has no effect is left out. */
export const bonusList = (values: Partial<Record<TraitId, number>>): Bonus[] =>
  (Object.entries(values) as [TraitId, number][])
    .filter(([, n]) => n)
    .map(([field, n]) => ({
      text: texts.traits[field](signed(n)),
      good: isGood(field, n),
    }));

export const traitList = (list: Bonus[]) =>
  `<ul class="traits">${list.map((o) => `<li class="${o.good ? 'good' : 'bad'}">${o.text}</li>`).join('')}</ul>`;

/* Values of a weapon that are added as a count. All others change in percent. */
const COUNTED: WeaponField[] = ['pierce', 'bounces', 'jumps', 'targets'];

/* What changes about a weapon from level to the next one, level 6 is the promotion */
export function weaponChanges(k: WeaponId, level: number) {
  const { fields } = WEAP[k],
    before = weaponLevel(k, level),
    after = weaponLevel(k, level + 1),
    more = after[fields.indexOf('count')]! - before[fields.indexOf('count')]!,
    changes: Partial<Record<Exclude<WeaponField, 'count'>, number>> = {};
  fields.forEach((field, i) => {
    if (field === 'count' || after[i] === undefined) return;
    changes[field] = COUNTED.includes(field)
      ? after[i] - before[i]!
      : percent(after[i] / before[i]!);
  });
  return [
    ...(more
      ? [
          {
            text:
              signed(more) +
              ' ' +
              (texts.weapons[k] as { units?: string[] }).units![Math.abs(more) === 1 ? 0 : 1],
            good: more > 0,
          },
        ]
      : []),
    ...bonusList(changes),
  ];
}

/* What is different about a variant compared to the original, the same at every level */
export function variantChanges(k: WeaponId, id: VariantId) {
  const {
      times = {},
      plus = {},
      size,
      flight,
      speed,
    } = (VARIANTS[k] as Record<string, Variant>)[id]!,
    { units = [] } = texts.weapons[k] as { units?: string[] },
    { count: share, ...factors } = times,
    { count: more, ...added } = plus;
  return [
    ...(share
      ? [{ text: texts.workshop.share(signed(percent(share)), units[1]!), good: share > 1 }]
      : []),
    ...(more
      ? [{ text: signed(more) + ' ' + units[Math.abs(more) === 1 ? 0 : 1], good: more > 0 }]
      : []),
    ...bonusList({
      ...Object.fromEntries(Object.entries(factors).map(([field, f]) => [field, percent(f)])),
      ...added,
      ...(speed && { v: percent(speed) }),
      ...(flight && { reach: percent(flight) }),
      ...(size && { size: percent(size) }),
    }),
  ];
}

/* What a tier brings compared to none. Mugs circle faster instead of pausing. */
export function tierBonuses(k: WeaponId, tier: number) {
  const { dmg, cd = 1, spin = 1 } = TIERS[tier - 1]!,
    turns = WEAP[k].fields.includes('spin');
  return bonusList({
    dmg: percent(dmg),
    ...(turns ? { spin: percent(spin) } : { cd: percent(cd) }),
  });
}

/* Which status effects a weapon causes or benefits from, one sentence each */
export const statusHints = (weapon: WeaponId) =>
  (Object.entries(STATUS) as [StatusId, Status][])
    .filter(([, { by, weapons }]) => by === weapon || weapons.includes(weapon))
    .map(([k, { by, weapons }]) =>
      texts.offers[by === weapon ? 'causes' : 'benefits'][k](
        (by === weapon ? weapons : [by]).map((w) => texts.weapons[w].name).join(', '),
      ),
    );

export function traits(k: CharacterId) {
  const o = CHARACTERS[k],
    factor = (field: Exclude<keyof Character, 'c' | 'w' | 'unlock'>) => percent(o[field] || 1);
  return bonusList({
    hp: o.hp - CHARACTERS.hero.hp,
    v: factor('v'),
    dmg: factor('dmg'),
    crit: o.crit,
    critDmg: o.critDmg,
    cd: factor('cd'),
    range: factor('range'),
    push: factor('push'),
    mag: factor('mag'),
    xp: factor('xp'),
    pay: factor('pay'),
    regen: o.regen,
    rolls: o.rolls,
    vetoes: o.vetoes,
    weapons: (o.weapons || SLOTS) - SLOTS,
    gear: (o.gear || SLOTS) - SLOTS,
  });
}
