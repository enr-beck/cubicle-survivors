/* Spielstand im Browserspeicher. */
import { max, floor, clamp } from './util.js';
import { DAY_TYPES, PLACES } from './data/days.js';
import { ACHIEVEMENTS, CHARACTERS, UPGRADES } from './data/career.js';
import { LOOKS } from './data/looks.js';
import { GOALS, STAKES } from './data/goals.js';
import { ROUND_LIMIT } from './data/statistics.js';

const write = (career) => {
  try {
    localStorage.setItem('cubicle-survivors-career', JSON.stringify(career));
  } catch (e) {}
};
export const save = () => write(S);
/* Ab Version 2 muss man Bürostuhl und Rundmail freischalten. Stände ohne Version sind älter und behalten beide.
   Ab Version 3 gehören Gummiband und Zimmerpflanze zu anderen Erfolgen. Wer die früheren schon hatte, behält die Waffen:
   Diese Erfolge stehen in formerly, passend zum gleichnamigen Feld in src/data/weapons.js. */
const VERSION = 3;
const FORMER = ['paperjam', 'greenthumb'];
/* Das Spiel hieß früher „Feierabend“, Schlüssel, Feldnamen und Kennungen im Speicher waren deutsch. Solche Stände werden beim Laden übersetzt und bleiben unter dem alten Schlüssel unverändert liegen. */
const OLD_KEYS = { career: 'karriere', best: 'best', sound: 'ton' };
export const stored = (k) =>
  localStorage.getItem('cubicle-survivors-' + k) ??
  localStorage.getItem('feierabend-' + OLD_KEYS[k]);
const OLD_FIELDS = {
  geld: 'money',
  ware: 'upgrades',
  da: 'owned',
  wer: 'character',
  tag: 'day',
  frei: 'maxDay',
  erf: 'achievements',
  siege: 'winners',
  ort: 'place',
  schicht: 'shift',
};
const OLD_IDS = {
  prakti: 'intern',
  haus: 'janitor',
  buero: 'office',
  kissen: 'cushion',
  sohlen: 'insoles',
  brille: 'glasses',
  rat: 'council',
  lohn: 'raise',
  schein: 'sicknote',
  mittag: 'noon',
  stau: 'paperjam',
  daumen: 'greenthumb',
  befoerdert: 'promoted',
  rauch: 'smokebreak',
  kuchen: 'cake',
  papierlos: 'paperless',
  chef: 'manager',
  drei: 'triple',
  dienst: 'worktorule',
  quartal: 'quarter',
  alle: 'team',
};

function readSave() {
  const o = JSON.parse(stored('career'));
  if (!o || !('geld' in o)) return o;
  const id = (k) => OLD_IDS[k] || k,
    n = {};
  for (const k in OLD_FIELDS) n[OLD_FIELDS[k]] = o[k];
  for (const k of ['owned', 'achievements', 'winners']) n[k] = n[k]?.map(id);
  n.character = id(n.character);
  n.place = id(n.place);
  n.upgrades = Object.fromEntries(Object.entries(n.upgrades || {}).map(([k, v]) => [id(k), v]));
  return n;
}

/* Übernimmt nur Runden mit bekannten Kennungen */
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
      upgrades: max(0, floor(+r.upgrades) || 0),
      won: !!r.won,
      daily: !!r.daily,
    }))
    .slice(-ROUND_LIMIT);

/* Liest den Spielstand aus dem Browserspeicher, ungültige Werte werden verworfen. */
export function loadCareer() {
  const S = {
    version: VERSION,
    money: 0,
    upgrades: {},
    owned: ['hero'],
    character: 'hero',
    day: 0,
    maxDay: 0,
    achievements: [],
    formerly: [],
    winners: [],
    place: 'office',
    /* gekaufte Outfits und Böden, getragenes Outfit und Boden je Stockwerk */
    looks: { owned: [], outfit: '', floors: {} },
    /* Zielvereinbarung für den nächsten Tag: Ziel k und Einsatz stake */
    goal: null,
    /* gespielte Runden für die Statistik, siehe src/game/statistics.js */
    rounds: [],
    shift: null,
  };
  try {
    const o = readSave();
    if (o) {
      S.money = max(0, floor(+o.money) || 0);
      for (const k in UPGRADES)
        S.upgrades[k] = clamp(floor(+o.upgrades?.[k]) || 0, 0, UPGRADES[k].p.length);
      for (const k in CHARACTERS) if (k !== 'hero' && o.owned?.includes(k)) S.owned.push(k);
      S.maxDay = clamp(floor(+o.maxDay) || 0, 0, DAY_TYPES.length - 1);
      S.day = clamp(floor(+o.day) || 0, 0, S.maxDay);
      if (S.owned.includes(o.character)) S.character = o.character;
      S.achievements = Object.keys(ACHIEVEMENTS).filter((k) => o.achievements?.includes(k));
      if (o.goal && Object.hasOwn(GOALS, o.goal.k) && STAKES.includes(o.goal.stake))
        S.goal = { k: o.goal.k, stake: o.goal.stake };
      S.rounds = loadRounds(o.rounds);
      const { owned, outfit, floors } = o.looks || {};
      S.looks.owned = Object.values(LOOKS)
        .flatMap(Object.keys)
        .filter((k) => owned?.includes?.(k));
      const usable = (kind, k) => Object.hasOwn(LOOKS[kind], k) && S.looks.owned.includes(k);
      if (usable('outfit', outfit)) S.looks.outfit = outfit;
      for (const k in PLACES) if (usable('floor', floors?.[k])) S.looks.floors[k] = floors[k];
      S.winners = Object.keys(CHARACTERS).filter((k) => o.winners?.includes(k));
    } else if (JSON.parse(stored('best'))?.won) S.maxDay = 1;
  } catch (e) {}
  try {
    const o = readSave();
    if (o && Object.hasOwn(PLACES, o.place)) {
      const { requires } = PLACES[o.place];
      if (!requires || S.achievements.includes(requires)) S.place = o.place;
    }
    const h = o?.shift;
    if (h && typeof h.d === 'string' && (h.run || typeof h.text === 'string')) {
      S.shift = { d: h.d, p: floor(+h.p) || 0, n: floor(+h.n) || 1 };
      const r = h.run;
      if (r)
        S.shift.run = {
          t: max(0, +r.t || 0),
          k: floor(+r.k) || 0,
          won: !!r.won,
          n: floor(+r.n) || 1,
        };
      /* ältere Stände enthalten statt der Werte den fertigen deutschen Text */
      else S.shift.text = h.text;
    }
  } catch (e) {}
  /* bereits Geschafftes aus älteren Spielständen anerkennen. */
  try {
    const b = JSON.parse(stored('best')),
      legacy = [];
    if (S.maxDay > 0) legacy.push('noon', 'paperjam', 'manager');
    else if (b && b.t >= 180) legacy.push('noon');
    if (stored('career') ? !(readSave()?.version >= 2) : b) legacy.push('crowd', 'meeting');
    const missing = legacy.filter((k) => !S.achievements.includes(k));
    for (const k of missing) {
      S.achievements.push(k);
      S.money += ACHIEVEMENTS[k].g || 0;
    }
    const o = readSave(),
      kept = o?.version >= 3 ? o.formerly : S.achievements;
    S.formerly = FORMER.filter((k) => kept?.includes(k));
    if (missing.length) write(S);
  } catch (e) {}
  return S;
}
export const S = loadCareer();
export const isUnlocked = (o) =>
  !o.requires || S.achievements.includes(o.requires) || S.formerly.includes(o.formerly);
export const upgradeLevel = (k) => S.upgrades[k] || 0;
