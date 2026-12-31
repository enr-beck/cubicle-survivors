/* Values of the player: as a table when pausing, as a list of bonuses when picking.
   Explains where each value comes from. */
import {
  game,
  BASE,
  shop,
  fromGear,
  mulD,
  mulC,
  critChance,
  critDamage,
  speedFactor,
  armorFactor,
  sizeFactor,
  healing,
  hitPause,
  levelHeal,
  freshFactor,
  woundedFactor,
  rollFactor,
  mealFactor,
  pickupRange,
  experienceFactor,
  payFactor,
  weaponSlots,
  gearSlots,
  extra,
  extraRolls,
  extraVetoes,
  extraMaterial,
  extraShots,
  durationFactor,
  rangeFactor,
  pushFactor,
  bossFactor,
  snackFactor,
  foeSpeedFactor,
} from '../state.ts';
import { CHARACTERS, SLOTS, UPGRADES } from '../data/career.ts';
import { texts, formatNumber } from '../i18n.ts';
import type { TraitId } from './traits.ts';
import { bonusList, isGood, percent, signed } from './traits.ts';
import type { Character, ExtraId, GearField, UpgradeId } from '../types.ts';

/* base and value: number for the office clerk on the first day and right now. factor instead: 1 is 100%.
   shop, extra: upgrade and small bonus that change the value, step: per level if it is not n in UPGRADES.
   absolute: the character has its own base value instead of a bonus. unit: see texts.stats.units */
interface Stat {
  base?: number;
  value?: () => number;
  factor?: () => number;
  digits?: number;
  absolute?: boolean;
  unit?: 'percent' | 'seconds';
  shop?: UpgradeId;
  extra?: ExtraId;
  /* effect of the small bonus on the value, if it is not simply its sum */
  extraEffect?: () => number;
  step?: number;
}
const stats = {
  survival: {
    hp: {
      base: CHARACTERS.hero.hp,
      value: () => game.p.mh,
      absolute: true,
      shop: 'cushion',
      extra: 'cookie',
    },
    regen: { base: BASE.healing, value: healing, shop: 'thermos', extra: 'breeze' },
    levelHeal: { base: BASE.levelHeal, value: levelHeal },
    meal: { factor: mealFactor, shop: 'vouchers' },
    armor: { factor: armorFactor },
    hitPause: { base: BASE.hitPause, value: hitPause, unit: 'seconds', shop: 'protection' },
    foeSlow: { factor: foeSpeedFactor },
  },
  movement: {
    v: {
      factor: () => (game.p.v / BASE.speed) * speedFactor(),
      shop: 'insoles',
      extra: 'shortcut',
    },
    roll: { factor: rollFactor, shop: 'insoles', step: -UPGRADES.insoles.roll! },
  },
  attack: {
    dmg: { factor: mulD, shop: 'glasses', extra: 'praise' },
    crit: { base: BASE.crit, value: critChance, unit: 'percent', shop: 'penny', extra: 'clover' },
    critDmg: { base: BASE.critDmg, value: critDamage, unit: 'percent', shop: 'emphasis' },
    /* also with one decimal place, one level of the fast-track folder gives less than 1% */
    cd: {
      factor: mulC,
      digits: 1,
      shop: 'binder',
      step: -UPGRADES.binder.n!,
      extra: 'powerbar',
      extraEffect: () => (snackFactor() - 1) * 100,
    },
    range: { factor: rangeFactor, digits: 1, shop: 'floorplan' },
    duration: { factor: durationFactor, shop: 'extension' },
    size: { factor: sizeFactor },
    push: { factor: pushFactor, shop: 'elbows' },
    bossDmg: { factor: bossFactor, shop: 'rhetoric', extra: 'priority' },
    fresh: { factor: freshFactor },
    wounded: { factor: woundedFactor },
    pierce: { base: 0, value: () => fromGear('pierce') },
    blasterShots: { base: 0, value: () => extraShots('blaster') },
    shots: { base: 0, value: () => extraShots('stapler') },
  },
  growth: {
    mag: { factor: () => pickupRange() / BASE.pickup, shop: 'nametag' },
    /* with one decimal place, one level of the training course gives less than 1% */
    xp: { factor: experienceFactor, digits: 1, shop: 'course' },
    pay: { factor: payFactor, shop: 'raise' },
    rolls: { base: 0, value: extraRolls, shop: 'council' },
    vetoes: { base: 0, value: extraVetoes, shop: 'veto' },
    material: { base: 0, value: extraMaterial, shop: 'requisition' },
    weapons: { base: SLOTS, value: () => weaponSlots(), absolute: true },
    gear: { base: SLOTS, value: () => gearSlots(), absolute: true },
  },
} satisfies Record<string, Partial<Record<TraitId, Stat>>>;
type Group = keyof typeof stats;
/* Every value is in exactly one group */
type FieldOf<K extends Group> = K extends Group ? keyof (typeof stats)[K] : never;
export type StatField = FieldOf<Group>;
export const STATS: Record<Group, Partial<Record<StatField, Stat>>> = stats;
const ALL: Record<StatField, Stat> = Object.assign({}, ...Object.values(STATS));

/* without rounding errors of the decimals, otherwise it would sometimes say "+0" */
const rounded = (n: number, digits = 2) => Math.round(n * 10 ** digits) / 10 ** digits;

const baseOf = (field: StatField) => (ALL[field].factor ? 100 : ALL[field].base!);
export function valueOf(field: StatField) {
  const { factor, value, digits = 0 } = ALL[field];
  return factor ? rounded(factor() * 100, digits) : rounded(value!());
}
const difference = (field: StatField) => rounded(valueOf(field) - baseOf(field));

/* What a small bonus has added up to, by the value it changes */
export const extraEffect = (k: ExtraId) =>
  Object.fromEntries(
    Object.entries(ALL)
      .filter(([, o]) => o.extra === k)
      .map(([field, o]) => [field, rounded(o.extraEffect?.() ?? extra(k))]),
  );

/* Sum of character, shop, gear and small bonuses, compared with the office clerk on the first day */
export const currentBonuses = () => [
  ...bonusList(Object.fromEntries(Object.keys(ALL).map((field) => [field, difference(field)]))),
  ...(game.p.rev ? [{ text: texts.upgrades.sicknote.name, good: true }] : []),
];

/* What changes a value: where it comes from, the id there and by how much */
interface Source {
  from: keyof typeof NAMES;
  k: string;
  n: number;
}
export function sources(field: StatField) {
  const o = ALL[field],
    { character } = game,
    own = character[field as keyof Character] as number | undefined,
    list: Source[] = [
      {
        from: 'character',
        k: game.p.k,
        n: o.absolute ? (own ?? o.base!) - o.base! : o.factor ? percent(own ?? 1) : own || 0,
      },
    ];
  if (o.shop)
    list.push({ from: 'shop', k: o.shop, n: shop(o.shop) * (o.step ?? UPGRADES[o.shop].n!) });
  for (const [k, level] of Object.entries(game.p.p))
    list.push({ from: 'gear', k, n: fromGear(field as GearField, { [k]: level }) });
  if (o.extra) list.push({ from: 'extra', k: o.extra, n: o.extraEffect?.() ?? extra(o.extra) });
  return list.map((s) => ({ ...s, n: rounded(s.n) })).filter((s) => s.n);
}

const withUnit = (field: StatField, number: string) => {
  const { factor, unit } = ALL[field],
    format = texts.stats.units[(factor ? 'percent' : unit)!];
  return format ? format(number) : number;
};
const goodOrBad = (field: StatField, n: number) => (n ? (isGood(field, n) ? 'good' : 'bad') : '');

/* Every row is a button, so that keyboard, controller and taps reach the explanation too */
const row = (field: StatField | 'sicknote', name: string, value: string | number, status: string) =>
  `<button class="stat ${status}" data-stat="${field}"><span>${name}</span> <strong>${value}</strong></button>`;

export function statTable() {
  const t = texts.stats,
    rows = (group: Group) =>
      Object.keys(STATS[group]).map((field) =>
        row(
          field,
          t.names[field],
          withUnit(field, formatNumber(valueOf(field))),
          goodOrBad(field, difference(field)),
        ),
      );
  return `<div class="stats">${Object.keys(STATS)
    .map((group) => {
      const list = rows(group);
      if (group === 'survival' && game.p.rev)
        list.push(row('sicknote', texts.upgrades.sicknote.name, t.ready, 'good'));
      return `<section class="${group}"><h3>${t.groups[group]}</h3>${list.join('')}</section>`;
    })
    .join('')}</div>`;
}

const NAMES = {
  character: 'characters',
  shop: 'upgrades',
  gear: 'gear',
  extra: 'extras',
} as const;

/* Explanation of a row: the base value and everything that changes it */
export function explainStat(field: StatField | 'sicknote') {
  const t = texts.stats;
  if (field === 'sicknote') {
    const { name, text } = texts.upgrades.sicknote;
    return `<strong>${name}</strong><p>${text}</p>`;
  }
  const hints: Partial<Record<StatField, string>> = t.notes,
    list = sources(field),
    line = (name: string, value: string | number, status = '') =>
      `<div class="${status}"><dt>${name}</dt><dd>${value}</dd></div>`,
    notes = [
      ...(hints[field] ? [hints[field]] : []),
      ...(list.length ? [] : [t.unchanged]),
      /* Pieces of gear add up, everything else is multiplied */
      ...(ALL[field].factor && new Set(list.map((s) => s.from)).size > 1 ? [t.multiplied] : []),
    ];
  return (
    `<strong>${t.names[field]}</strong><dl>` +
    line(t.base, withUnit(field, formatNumber(baseOf(field)))) +
    list
      .map(({ from, k, n }) =>
        line(
          t.from[from]((texts[NAMES[from]] as Record<string, { name: string }>)[k]!.name),
          withUnit(field, signed(n)),
          goodOrBad(field, n),
        ),
      )
      .join('') +
    `</dl>${notes.map((s) => `<p>${s}</p>`).join('')}`
  );
}
