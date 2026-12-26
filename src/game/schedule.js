/* When which boss appears, for the daily schedule and the progress bar. */
import { floor } from '../util.js';
import { BOSSES, PLACES } from '../data/days.js';

/* Boss at the start of a minute of play. In overtime a random one comes every two minutes. */
export function bossAt(m, place) {
  if (m > 8) return m % 2 === 0 ? 'random' : null;
  return bossIn(BOSSES[m], place) || null;
}

/* Some floors have their own bosses, see PLACES */
export const bossIn = (k, place) => PLACES[place].bosses?.[k] || k;

/* The same goes for enemies. If one has several counterparts, this is the most common one. */
export function foeIn(k, place) {
  const [first] = Object.entries(PLACES[place].foes?.[k] || {}).sort((a, b) => b[1] - a[1]);
  return first ? first[0] : k;
}

/* Whom a boss stands in for: the server cabinet, for example, counts like the printer */
export function bossRole(k) {
  for (const { bosses = {} } of Object.values(PLACES))
    for (const role in bosses) if (bosses[role] === k) return role;
  return k;
}

/* Section of the progress bar: the whole workday, in overtime
   the two minutes until the next boss each time. Times in seconds. */
export function daySection(T, place, won) {
  const overtime = T >= 600 || (won && T >= 480),
    from = overtime ? floor(T / 120) * 120 : 0,
    to = overtime ? from + 120 : 480,
    bosses = [];
  for (let m = from / 60 + 1; m <= to / 60; m++) {
    const k = bossAt(m, place);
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
  MARATHON_PLACES.map((place) => ({ k: bossIn(role, place), place })),
);
