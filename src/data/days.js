/* Tagesablauf, Bosse, Stockwerke, Ereignisse und Arbeitstage. Texte dazu stehen in src/lang/. */

/* Welche Gegner in welcher Stunde erscheinen */
export const DAY = [
  ['note'],
  ['note', 'note', 'mail'],
  ['note', 'mail', 'binder'],
  ['note', 'note', 'binder', 'mail'],
  ['note', 'note', 'mail', 'mail', 'binder', 'binder', 'phone', 'phone', 'chatterbox'],
  ['mail', 'note', 'binder', 'cal', 'xls'],
  ['cal', 'binder', 'phone', 'mail', 'note', 'xls', 'chatterbox'],
  ['cal', 'binder', 'mail', 'mail', 'phone', 'xls', 'consultant'],
  ['cal', 'binder', 'mail', 'phone', 'note', 'xls', 'consultant', 'chatterbox'],
];
export const BOSSES = { 3: 'printer', 6: 'meeting', 8: 'manager' };
/* bosses: wer die Bosse aus dem Großraumbüro in diesem Stockwerk vertritt */
export const PLACES = {
  office: { money: 1 },
  server: {
    money: 1.25,
    requires: 'manager',
    bosses: { printer: 'cabinet', meeting: 'hacker', manager: 'update' },
  },
};
export const EVENT = {
  fire: { t: 12 },
  dark: { t: 14 },
  cake: {
    t: 26,
  },
};
export const DAY_TYPES = [
  { hp: 1, dm: 1, count: 1, v: 1, money: 1 },
  {
    hp: 1.18,
    dm: 1.15,
    count: 1.05,
    v: 1,
    money: 1.4,
  },
  {
    hp: 1.5,
    dm: 1.25,
    count: 1.15,
    v: 1.05,
    money: 2,
  },
];
/* Einarbeitungszeit: Um diesen Anteil halten Gegner weniger aus, je Waffe, die hier genannt und noch gesperrt ist.
   Ohne sie wären die ersten Runden ohne Bürostuhl und Rundmail deutlich schwerer. */
export const TRAINING = { relief: 0.2, weapons: ['chair', 'mail'] };
