/* Save in browser storage. */
import { max, floor, clamp } from './util.js';
import { DAY_TYPES, PLACES, REGULAR_DAYS, STRESS } from './data/days.js';
import { ACHIEVEMENTS, CHARACTERS, DAILY_SHIFTS, UPGRADES } from './data/career.js';
import { FOE } from './data/foes.js';
import { PACKING, VARIANTS, WEAP } from './data/weapons.js';
import { MATERIALS, TIERS, TIER_MATERIALS } from './data/materials.js';
import { LOOKS } from './data/looks.js';
import { GOALS, STAKES } from './data/goals.js';
import { ROUND_LIMIT } from './data/statistics.js';

export const stored = (k) => localStorage.getItem('cubicle-survivors-' + k);
export const save = () => {
  try {
    localStorage.setItem('cubicle-survivors-career', JSON.stringify(S));
  } catch (e) {}
};

/* Unknown stress levels become valid ones */
const level = (n) => clamp(floor(+n) || 0, 0, STRESS.length);

/* Only takes over runs with known IDs */
const loadRounds = (list) =>
  (Array.isArray(list) ? list : [])
    .filter(
      (r) =>
        r &&
        Object.hasOwn(CHARACTERS, r.character) &&
        Object.hasOwn(PLACES, r.place) &&
        Number.isInteger(r.day) &&
        DAY_TYPES[r.day],
    )
    .map((r) => ({
      character: r.character,
      place: r.place,
      day: r.day,
      stress: level(r.stress),
      upgrades: max(0, floor(+r.upgrades) || 0),
      won: !!r.won,
      daily: !!r.daily,
    }))
    .slice(-ROUND_LIMIT);

/* Regular workdays are unlocked one after the other, the others by an achievement */
export const dayUnlocked = (i, { maxDay, achievements } = S) =>
  DAY_TYPES[i]?.requires ? achievements.includes(DAY_TYPES[i].requires) : i >= 0 && i <= maxDay;

/* The workday that comes with an achievement, -1 if there is none */
export const dayFrom = (achievement) => DAY_TYPES.findIndex((o) => o.requires === achievement);

/* Reads the save from browser storage, invalid values are discarded. */
export function loadCareer() {
  const S = {
    money: 0,
    upgrades: {},
    owned: ['hero'],
    character: 'hero',
    day: 0,
    maxDay: 0,
    achievements: [],
    winners: [],
    place: 'office',
    /* chosen stress level and the highest unlocked one per floor, see src/game/stress.js */
    stress: 0,
    maxStress: {},
    /* outfits and floor coverings bought, outfit worn, floor covering per floor, companion, chair of the dodge roll, gilding and title.
       What comes with an achievement is not in owned, see src/game/looks.js. */
    looks: { owned: [], outfit: '', floors: {}, companion: '', chair: '', gilding: '', title: '' },
    /* variants of the starting weapons bought and the one chosen per weapon, see src/game/variants.js */
    variants: { owned: [], chosen: {} },
    /* weapons that are not offered, see src/game/packing.js */
    leftAtHome: [],
    /* materials collected, see src/game/materials.js */
    materials: {},
    /* tier per starting weapon, see src/game/tiers.js */
    tiers: {},
    /* Performance target for the next day: target k and stake */
    goal: null,
    /* runs played for the statistics, see src/game/statistics.js */
    rounds: [],
    /* weapons promoted at least once, variants of a starting weapon that have won, and days with a daily shift,
       see src/game/milestones.js */
    promoted: [],
    variantWins: [],
    shifts: [],
    /* enemies defeated per floor, see src/game/defeated.js */
    defeated: Object.fromEntries(Object.keys(PLACES).map((k) => [k, {}])),
    shift: null,
    /* best marathon: bosses beaten and seconds */
    marathon: null,
    /* second ones of two alternating bosses that come on the next workday, see src/game/run.js */
    alternate: {},
  };
  try {
    const o = JSON.parse(stored('career'));
    if (o) {
      S.money = max(0, floor(+o.money) || 0);
      for (const k in UPGRADES)
        S.upgrades[k] = clamp(floor(+o.upgrades?.[k]) || 0, 0, UPGRADES[k].p.length);
      for (const k in CHARACTERS) if (k !== 'hero' && o.owned?.includes(k)) S.owned.push(k);
      S.maxDay = clamp(floor(+o.maxDay) || 0, 0, REGULAR_DAYS - 1);
      if (S.owned.includes(o.character)) S.character = o.character;
      S.achievements = Object.keys(ACHIEVEMENTS).filter((k) => o.achievements?.includes(k));
      if (Number.isInteger(o.day) && dayUnlocked(o.day, S)) S.day = o.day;
      if (o.goal && Object.hasOwn(GOALS, o.goal.k) && STAKES.includes(o.goal.stake))
        S.goal = { k: o.goal.k, stake: o.goal.stake };
      S.stress = level(o.stress);
      for (const k in PLACES) if (level(o.maxStress?.[k])) S.maxStress[k] = level(o.maxStress[k]);
      S.rounds = loadRounds(o.rounds);
      for (const place in PLACES)
        for (const k in FOE) {
          const n = floor(+o.defeated?.[place]?.[k]);
          if (n > 0 && n < Infinity) S.defeated[place][k] = n;
        }
      const { owned, outfit, floors, companion, chair, gilding, title } = o.looks || {};
      S.looks.owned = Object.values(LOOKS)
        .flatMap(Object.entries)
        .filter(([k, { by }]) => !by && owned?.includes?.(k))
        .map(([k]) => k);
      const usable = (kind, k) =>
        Object.hasOwn(LOOKS[kind], k) &&
        (S.looks.owned.includes(k) || S.achievements.includes(LOOKS[kind][k].by));
      if (usable('outfit', outfit)) S.looks.outfit = outfit;
      if (usable('companion', companion)) S.looks.companion = companion;
      if (usable('chair', chair)) S.looks.chair = chair;
      if (usable('gilding', gilding)) S.looks.gilding = gilding;
      if (usable('title', title)) S.looks.title = title;
      for (const k in PLACES) if (usable('floor', floors?.[k])) S.looks.floors[k] = floors[k];
      const { owned: bought, chosen } = o.variants || {};
      for (const weapon in VARIANTS)
        for (const id in VARIANTS[weapon]) {
          if (!bought?.includes?.(id)) continue;
          S.variants.owned.push(id);
          if (chosen?.[weapon] === id) S.variants.chosen[weapon] = id;
        }
      if (Array.isArray(o.leftAtHome))
        S.leftAtHome = Object.keys(WEAP)
          .filter((k) => o.leftAtHome.includes(k))
          .slice(0, PACKING.max);
      for (const k in MATERIALS) {
        const n = floor(+o.materials?.[k]);
        /* 0 stays, it means that the material was collected before */
        if (n >= 0 && n < Infinity) S.materials[k] = n;
      }
      for (const weapon in TIER_MATERIALS) {
        const n = clamp(floor(+o.tiers?.[weapon]) || 0, 0, TIERS.length);
        if (n) S.tiers[weapon] = n;
      }
      S.promoted = Object.keys(WEAP).filter((k) => o.promoted?.includes?.(k));
      S.variantWins = Object.values(VARIANTS)
        .flatMap(Object.keys)
        .filter((id) => o.variantWins?.includes?.(id));
      if (Array.isArray(o.shifts))
        S.shifts = [...new Set(o.shifts)]
          .filter((d) => /^\d{4}-\d\d-\d\d$/.test(d))
          .slice(0, DAILY_SHIFTS);
      const { beaten, t } = o.marathon || {};
      if (Number.isInteger(beaten) && beaten > 0 && t > 0 && t < Infinity)
        S.marathon = { beaten, t };
      for (const { alternates } of Object.values(PLACES))
        for (const k of Object.values(alternates || {}))
          if (o.alternate?.[k] === true) S.alternate[k] = true;
      S.winners = Object.keys(CHARACTERS).filter((k) => o.winners?.includes(k));
    }
  } catch (e) {}
  try {
    const o = JSON.parse(stored('career'));
    if (o && Object.hasOwn(PLACES, o.place)) {
      const { requires } = PLACES[o.place];
      if (!requires || S.achievements.includes(requires)) S.place = o.place;
    }
    const h = o?.shift,
      r = h?.run;
    if (r && typeof h.d === 'string')
      S.shift = {
        d: h.d,
        p: floor(+h.p) || 0,
        n: floor(+h.n) || 1,
        run: {
          t: max(0, +r.t || 0),
          k: floor(+r.k) || 0,
          won: !!r.won,
          n: floor(+r.n) || 1,
        },
      };
  } catch (e) {}
  return S;
}
export const S = loadCareer();
export const isUnlocked = (o) => !o.requires || S.achievements.includes(o.requires);
export const upgradeLevel = (k) => S.upgrades[k] || 0;
