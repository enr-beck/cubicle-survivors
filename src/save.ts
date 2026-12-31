/* Save in browser storage. */
import { max, floor, clamp } from './util.ts';
import { DAY_TYPES, PLACES, REGULAR_DAYS, STRESS, WEEK } from './data/days.ts';
import { ACHIEVEMENTS, CHARACTERS, DAILY_SHIFTS, UPGRADES } from './data/career.ts';
import { FOE } from './data/foes.ts';
import { PACKING, VARIANTS, WEAP } from './data/weapons.ts';
import { MATERIALS, TIERS, TIER_MATERIALS, TRADER } from './data/materials.ts';
import { SEMINARS } from './data/seminars.ts';
import { LOOKS } from './data/looks.ts';
import { GOALS, STAKES } from './data/goals.ts';
import { ROUND_LIMIT } from './data/statistics.ts';
import type {
  AchievementId,
  Career,
  CharacterId,
  Goal,
  Look,
  LookId,
  LookKind,
  Round,
  UpgradeId,
  VariantId,
  WeaponId,
  Wins,
} from './types.ts';

/* What comes out of browser storage. It can be from another version or damaged, so every value is unknown until it
   has been checked. If even a list or a group is something else, loading stops there and the rest stays as it is
   for a new save. */
type Group = Record<string, unknown> | null | undefined;
type List = unknown[] | null | undefined;
type StoredRun = Partial<Record<keyof Round, unknown>> | null;
interface StoredCareer extends Partial<Record<keyof Career, unknown>> {
  upgrades?: Group;
  owned?: List;
  achievements?: List;
  winners?: List;
  wins?: Record<string, Partial<Record<keyof Wins, unknown>> | null> | null;
  goal?: Partial<Record<keyof Goal, unknown>> | null;
  maxStress?: Group;
  defeated?: Record<string, Group> | null;
  looks?:
    (Partial<Record<keyof Career['looks'], unknown>> & { owned?: List; floors?: Group }) | null;
  variants?: { owned?: List; chosen?: Group } | null;
  materials?: Group;
  trader?: Group;
  tiers?: Group;
  seminars?: Group;
  promoted?: List;
  variantWins?: List;
  marathon?: Group;
  week?: Group;
  alternate?: Group;
  shift?: { d?: unknown; p?: unknown; n?: unknown; run?: Group } | null;
}

export const stored = (k: string) => localStorage.getItem('cubicle-survivors-' + k);
export const save = () => {
  try {
    localStorage.setItem('cubicle-survivors-career', JSON.stringify(S));
  } catch (e) {}
};

/* Unknown stress levels become valid ones */
const level = (n: unknown) => clamp(floor(Number(n)) || 0, 0, STRESS.length);

/* Only takes over runs with known IDs */
const loadRounds = (list: unknown): Round[] =>
  (Array.isArray(list) ? (list as StoredRun[]) : [])
    .filter(
      (r): r is StoredRun & Pick<Round, 'character' | 'place' | 'day'> =>
        !!r &&
        Object.hasOwn(CHARACTERS, r.character) &&
        Object.hasOwn(PLACES, r.place) &&
        Number.isInteger(r.day) &&
        !!DAY_TYPES[r.day as number],
    )
    .map((r) => ({
      character: r.character,
      place: r.place,
      day: r.day,
      stress: level(r.stress),
      upgrades: max(0, floor(Number(r.upgrades)) || 0),
      won: !!r.won,
      daily: !!r.daily,
    }))
    .slice(-ROUND_LIMIT);

/* Adds a run to what its character has won. Losses and the daily shift change nothing. */
export function addWin(
  wins: Career['wins'],
  { character, day, stress, won, daily }: Omit<Round, 'place' | 'upgrades'>,
) {
  if (!won || daily) return;
  const best = (wins[character] ||= { stress: 0, days: [] });
  best.stress = max(best.stress, stress);
  if (!best.days.includes(day)) best.days.push(day);
}

/* Regular workdays are unlocked one after the other, the others by an achievement */
export const dayUnlocked = (
  i: number,
  { maxDay, achievements }: Pick<Career, 'maxDay' | 'achievements'> = S,
) => {
  const requires = DAY_TYPES[i]?.requires;
  return requires ? achievements.includes(requires) : i >= 0 && i <= maxDay;
};

/* The workday that comes with an achievement, -1 if there is none */
export const dayFrom = (achievement: AchievementId) =>
  DAY_TYPES.findIndex((o) => o.requires === achievement);

/* Reads the save from browser storage, invalid values are discarded. */
export function loadCareer(): Career {
  const S: Career = {
    money: 0,
    upgrades: {},
    owned: ['hero'],
    character: 'hero',
    day: 0,
    maxDay: 0,
    achievements: [],
    winners: [],
    /* what each character has won, for its card in the HR office */
    wins: {},
    place: 'office',
    /* chosen stress level and the highest unlocked one per floor, see src/game/stress.ts */
    stress: 0,
    maxStress: {},
    /* outfits and floor coverings bought, outfit worn, floor covering per floor, companion, chair of the dodge roll, gilding and title.
       What comes with an achievement is not in owned, see src/game/looks.ts. */
    looks: { owned: [], outfit: '', floors: {}, companion: '', chair: '', gilding: '', title: '' },
    /* variants of the starting weapons bought and the one chosen per weapon, see src/game/variants.ts */
    variants: { owned: [], chosen: {} },
    /* weapons that are not offered, see src/game/packing.ts */
    leftAtHome: [],
    /* materials collected, see src/game/materials.ts */
    materials: {},
    /* how often the price of a material has doubled, see src/game/trader.ts */
    trader: {},
    /* tier per starting weapon, see src/game/tiers.ts */
    tiers: {},
    /* seminars per character, see src/game/seminars.ts */
    seminars: {},
    /* Performance target for the next day: target k and stake */
    goal: null,
    /* runs played for the statistics, see src/game/statistics.ts */
    rounds: [],
    /* weapons promoted at least once, variants of a starting weapon that have won, and days with a daily shift,
       see src/game/milestones.ts */
    promoted: [],
    variantWins: [],
    shifts: [],
    /* enemies defeated per floor, see src/game/defeated.ts */
    defeated: Object.fromEntries(Object.keys(PLACES).map((k) => [k, {}])) as Career['defeated'],
    shift: null,
    /* boss marathon: chosen stress level, highest unlocked one and per level the best one with bosses beaten and seconds */
    marathon: { stress: 0, unlocked: 0, best: {} },
    /* best work week: days survived and pay */
    week: null,
    /* second ones of two alternating bosses that come on the next workday, see src/game/run.ts */
    alternate: {},
  };
  try {
    const o = JSON.parse(stored('career')) as StoredCareer | null;
    if (o) {
      S.money = max(0, floor(Number(o.money)) || 0);
      for (const k of Object.keys(UPGRADES))
        S.upgrades[k] = clamp(floor(Number(o.upgrades?.[k])) || 0, 0, UPGRADES[k].p.length);
      for (const k of Object.keys(CHARACTERS))
        if (k !== 'hero' && o.owned?.includes(k)) S.owned.push(k);
      S.maxDay = clamp(floor(Number(o.maxDay)) || 0, 0, REGULAR_DAYS - 1);
      if (S.owned.includes(o.character as CharacterId)) S.character = o.character as CharacterId;
      S.achievements = Object.keys(ACHIEVEMENTS).filter((k) => o.achievements?.includes(k));
      if (Number.isInteger(o.day) && dayUnlocked(o.day as number, S)) S.day = o.day as number;
      if (o.goal && Object.hasOwn(GOALS, o.goal.k) && STAKES.includes(o.goal.stake as number))
        S.goal = { k: o.goal.k, stake: o.goal.stake as number };
      S.stress = level(o.stress);
      for (const k of Object.keys(PLACES)) {
        const n = level(o.maxStress?.[k]);
        if (n) S.maxStress[k] = n;
      }
      S.rounds = loadRounds(o.rounds);
      for (const k of Object.keys(CHARACTERS)) {
        const { stress, days } = o.wins?.[k] || {};
        if (!Array.isArray(days)) continue;
        for (const day of DAY_TYPES.keys())
          if (days.includes(day))
            addWin(S.wins, { character: k, day, stress: level(stress), won: true, daily: false });
      }
      /* wins from before they were remembered per character, as far as the statistics still know them */
      for (const round of S.rounds) addWin(S.wins, round);
      for (const place of Object.keys(PLACES))
        for (const k of Object.keys(FOE)) {
          const n = floor(Number(o.defeated?.[place]?.[k]));
          if (n > 0 && n < Infinity) S.defeated[place][k] = n;
        }
      const { owned, outfit, floors, companion, chair, gilding, title } = o.looks || {};
      S.looks.owned = Object.values(LOOKS)
        .flatMap((looks) => Object.entries(looks) as [LookId, Look][])
        .filter(([k, { by }]) => !by && owned?.includes?.(k))
        .map(([k]) => k);
      const usable = <K extends LookKind>(kind: K, k: unknown): k is LookId<K> => {
        const looks = LOOKS[kind] as Partial<Record<PropertyKey, Look>>;
        return (
          Object.hasOwn(looks, k) &&
          (S.looks.owned.includes(k as LookId) ||
            S.achievements.includes(looks[k]?.by as AchievementId))
        );
      };
      if (usable('outfit', outfit)) S.looks.outfit = outfit;
      if (usable('companion', companion)) S.looks.companion = companion;
      if (usable('chair', chair)) S.looks.chair = chair;
      if (usable('gilding', gilding)) S.looks.gilding = gilding;
      if (usable('title', title)) S.looks.title = title;
      for (const k of Object.keys(PLACES)) {
        const id = floors?.[k];
        if (usable('floor', id)) S.looks.floors[k] = id;
      }
      const { owned: bought, chosen } = o.variants || {};
      for (const weapon of Object.keys(VARIANTS))
        for (const id of Object.keys(VARIANTS[weapon]) as VariantId[]) {
          if (!bought?.includes?.(id)) continue;
          S.variants.owned.push(id);
          if (chosen?.[weapon] === id) S.variants.chosen[weapon] = id;
        }
      const { leftAtHome } = o;
      if (Array.isArray(leftAtHome))
        S.leftAtHome = Object.keys(WEAP)
          .filter((k) => leftAtHome.includes(k))
          .slice(0, PACKING.max);
      for (const k of Object.keys(MATERIALS)) {
        const n = floor(Number(o.materials?.[k]));
        /* 0 stays, it means that the material was collected before */
        if (n >= 0 && n < Infinity) S.materials[k] = n;
        const bought = clamp(floor(Number(o.trader?.[k])) || 0, 0, TRADER.most);
        if (bought) S.trader[k] = bought;
      }
      for (const weapon of Object.keys(TIER_MATERIALS)) {
        const n = clamp(floor(Number(o.tiers?.[weapon])) || 0, 0, TIERS.length);
        if (n) S.tiers[weapon] = n;
      }
      for (const k of Object.keys(CHARACTERS)) {
        const n = clamp(floor(Number(o.seminars?.[k])) || 0, 0, SEMINARS.p.length);
        if (n) S.seminars[k] = n;
      }
      S.promoted = Object.keys(WEAP).filter((k) => o.promoted?.includes?.(k));
      S.variantWins = Object.values(VARIANTS)
        .flatMap((variants) => Object.keys(variants) as VariantId[])
        .filter((id) => o.variantWins?.includes?.(id));
      if (Array.isArray(o.shifts))
        S.shifts = [...new Set(o.shifts as string[])]
          .filter((d) => /^\d{4}-\d\d-\d\d$/.test(d))
          .slice(0, DAILY_SHIFTS);
      S.marathon.stress = level(o.marathon?.stress);
      S.marathon.unlocked = level(o.marathon?.unlocked);
      for (let n = 0; n <= STRESS.length; n++) {
        const { beaten, t } = ((o.marathon?.best as Record<number, unknown>)?.[n] || {}) as {
          beaten: number;
          t: number;
        };
        if (Number.isInteger(beaten) && beaten > 0 && t > 0 && t < Infinity)
          S.marathon.best[n] = { beaten, t };
      }
      const { days, pay } = (o.week || {}) as { days: number; pay: number };
      if (
        Number.isInteger(days) &&
        days > 0 &&
        days <= WEEK.days.length &&
        pay >= 0 &&
        pay < Infinity
      )
        S.week = { days, pay: floor(pay) };
      for (const { alternates } of Object.values(PLACES))
        for (const k of Object.values(alternates || {}))
          if (o.alternate?.[k] === true) S.alternate[k] = true;
      S.winners = Object.keys(CHARACTERS).filter((k) => o.winners?.includes(k));
    }
  } catch (e) {}
  try {
    const o = JSON.parse(stored('career')) as StoredCareer | null;
    if (o && Object.hasOwn(PLACES, o.place)) {
      const { requires } = PLACES[o.place];
      if (!requires || S.achievements.includes(requires)) S.place = o.place;
    }
    const h = o?.shift,
      r = h?.run;
    if (r && typeof h.d === 'string')
      S.shift = {
        d: h.d,
        p: floor(Number(h.p)) || 0,
        n: floor(Number(h.n)) || 1,
        run: {
          t: max(0, Number(r.t) || 0),
          k: floor(Number(r.k)) || 0,
          won: !!r.won,
          n: floor(Number(r.n)) || 1,
        },
      };
  } catch (e) {}
  return S;
}
export const S = loadCareer();
export const isUnlocked = (o: { requires?: AchievementId }) =>
  !o.requires || S.achievements.includes(o.requires);
/* Highest stress level won with a character */
export const highestStress = (k: CharacterId) => S.wins[k]?.stress || 0;
export const upgradeLevel = (k: UpgradeId) => S.upgrades[k] || 0;
