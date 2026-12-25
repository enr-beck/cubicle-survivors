/* Wann welcher Boss erscheint, für den Tagesablauf und den Fortschrittsbalken. */
import { floor } from '../util.js';
import { BOSSES } from '../data/days.js';

/* Boss zu Beginn einer Spielminute. In den Überstunden kommt alle zwei Minuten ein zufälliger. */
export function bossAt(m, place) {
  if (m > 8) return m % 2 === 0 ? 'random' : null;
  return bossIn(BOSSES[m], place) || null;
}

/* Im Serverraum vertritt das Zwangs-Update den Chef */
export const bossIn = (k, place) => (k === 'manager' && place === 'server' ? 'update' : k);

/* Abschnitt des Fortschrittsbalkens: der ganze Arbeitstag, in den Überstunden
   jeweils die zwei Minuten bis zum nächsten Boss. Zeiten in Sekunden. */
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
