/* When which boss appears, for the daily schedule and the progress bar. */
import { floor } from '../util.ts';
import { BOSSES, PLACES } from '../data/days.ts';
import type { BossRole, FoeId, PlaceId } from '../types.ts';

type Turns = Partial<Record<FoeId, boolean>>;

/* Boss at the start of a minute of play. In overtime a random one comes every two minutes. */
export function bossAt(m: number, place: PlaceId, turns?: Turns): FoeId | 'random' | null {
  if (m > 8) return m % 2 === 0 ? 'random' : null;
  const role = BOSSES[m];
  return role ? bossIn(role, place, turns) : null;
}

/* Some floors have their own bosses or two that take turns, see PLACES. turns: which of the second ones are due */
export function bossIn(k: BossRole, place: PlaceId, turns: Turns = {}): FoeId {
  const { bosses, alternates } = PLACES[place];
  const other = alternates?.[k];
  return other && turns[other] ? other : bosses?.[k] || k;
}

/* Everyone who can stand in for a boss on this floor */
export const bossesIn = (k: BossRole, place: PlaceId): FoeId[] => [
  bossIn(k, place),
  ...[PLACES[place].alternates?.[k]].filter((o) => o !== undefined),
];

/* The same goes for enemies. If one has several counterparts, this is the most common one. */
export function foeIn(k: FoeId, place: PlaceId): FoeId {
  const [first] = Object.entries(PLACES[place].foes?.[k] || {}).sort((a, b) => b[1] - a[1]);
  return first ? (first[0] as FoeId) : k;
}

/* Whom a boss stands in for: the server cabinet, for example, counts like the printer */
export function bossRole(k: FoeId): FoeId {
  for (const { bosses, alternates } of Object.values(PLACES))
    for (const list of [bosses, alternates])
      for (const role in list) if (list[role as BossRole] === k) return role as BossRole;
  return k;
}

/* Section of the progress bar: the whole workday, in overtime
   the two minutes until the next boss each time. Times in seconds. */
export function daySection(T: number, place: PlaceId, won: boolean, turns?: Turns) {
  const overtime = T >= 600 || (won && T >= 480),
    from = overtime ? floor(T / 120) * 120 : 0,
    to = overtime ? from + 120 : 480,
    bosses: { k: FoeId | 'random'; t: number }[] = [];
  for (let m = from / 60 + 1; m <= to / 60; m++) {
    const k = bossAt(m, place, turns);
    if (k) bosses.push({ k, t: m * 60 });
  }
  return { from, to, bosses };
}

/* All bosses of the marathon with their floor, the easy ones first. New floors join by themselves
   as soon as all their bosses are their own, otherwise those of the office would come twice. */
const MARATHON_PLACES = Object.keys(PLACES).filter(
  (place) => place === 'office' || Object.values(BOSSES).every((k) => bossIn(k!, place) !== k),
);
export const MARATHON_BOSSES = Object.values(BOSSES).flatMap((role) =>
  MARATHON_PLACES.flatMap((place) => bossesIn(role!, place).map((k) => ({ k, place }))),
);
