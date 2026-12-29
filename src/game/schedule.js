/* When which boss appears, for the daily schedule and the progress bar. */
import { floor } from '../util.ts';
import { BOSSES, PLACES } from '../data/days.js';

/* Boss at the start of a minute of play. In overtime a random one comes every two minutes. */
export function bossAt(m, place, turns) {
  if (m > 8) return m % 2 === 0 ? 'random' : null;
  return bossIn(BOSSES[m], place, turns) || null;
}

/* Some floors have their own bosses or two that take turns, see PLACES. turns: which of the second ones are due */
export function bossIn(k, place, turns = {}) {
  const { bosses, alternates } = PLACES[place];
  return turns[alternates?.[k]] ? alternates[k] : bosses?.[k] || k;
}

/* Everyone who can stand in for a boss on this floor */
export const bossesIn = (k, place) => [
  bossIn(k, place),
  ...[PLACES[place].alternates?.[k]].filter(Boolean),
];

/* The same goes for enemies. If one has several counterparts, this is the most common one. */
export function foeIn(k, place) {
  const [first] = Object.entries(PLACES[place].foes?.[k] || {}).sort((a, b) => b[1] - a[1]);
  return first ? first[0] : k;
}

/* Whom a boss stands in for: the server cabinet, for example, counts like the printer */
export function bossRole(k) {
  for (const { bosses, alternates } of Object.values(PLACES))
    for (const list of [bosses, alternates])
      for (const role in list) if (list[role] === k) return role;
  return k;
}

/* Section of the progress bar: the whole workday, in overtime
   the two minutes until the next boss each time. Times in seconds. */
export function daySection(T, place, won, turns) {
  const overtime = T >= 600 || (won && T >= 480),
    from = overtime ? floor(T / 120) * 120 : 0,
    to = overtime ? from + 120 : 480,
    bosses = [];
  for (let m = from / 60 + 1; m <= to / 60; m++) {
    const k = bossAt(m, place, turns);
    if (k) bosses.push({ k, t: m * 60 });
  }
  return { from, to, bosses };
}

/* All bosses of the marathon with their floor, the easy ones first. New floors join by themselves
   as soon as all their bosses are their own, otherwise those of the office would come twice. */
const MARATHON_PLACES = Object.keys(PLACES).filter(
  (place) => place === 'office' || Object.values(BOSSES).every((k) => bossIn(k, place) !== k),
);
export const MARATHON_BOSSES = Object.values(BOSSES).flatMap((role) =>
  MARATHON_PLACES.flatMap((place) => bossesIn(role, place).map((k) => ({ k, place }))),
);
