/* Tagesablauf, Bosse, Stockwerke, Ereignisse und Arbeitstage. */

export const DAY = [
  ['Guten Morgen! Nur noch acht Stunden.', ['note']],
  ['Du hast 214 ungelesene E-Mails.', ['note', 'note', 'mail']],
  ['Die Ablage lebt.', ['note', 'mail', 'binder']],
  ['Mahlzeit! Der Drucker hat Papierstau.', ['note', 'note', 'binder', 'mail']],
  [
    'Suppenkoma. Das Telefon klingelt trotzdem.',
    ['note', 'note', 'mail', 'mail', 'binder', 'binder', 'phone', 'phone', 'chatterbox'],
  ],
  ['Dieser Termin zieht Folgetermine nach sich.', ['mail', 'note', 'binder', 'cal', 'xls']],
  [
    'Das Meeting hätte eine E-Mail sein können.',
    ['cal', 'binder', 'phone', 'mail', 'note', 'xls', 'chatterbox'],
  ],
  [
    '„Kannst du das noch schnell fertig machen?“',
    ['cal', 'binder', 'mail', 'mail', 'phone', 'xls', 'consultant'],
  ],
  [
    '17:00 Uhr. „Hast du kurz Zeit?“',
    ['cal', 'binder', 'mail', 'phone', 'note', 'xls', 'consultant', 'chatterbox'],
  ],
];
export const BOSSES = { 3: 'printer', 6: 'meeting', 8: 'manager' };
export const PLACES = {
  office: { n: 'Großraumbüro', d: 'Schreibtische, Pflanzen und um fünf der Chef.', money: 1 },
  server: {
    n: 'Serverraum',
    d: 'Enge Gänge, Kabel unter Strom und um fünf das Zwangs-Update.',
    money: 1.25,
    requires: 'manager',
    say: {
      0: 'Willkommen im Serverraum. Vorsicht, Kabel!',
      8: '17:00 Uhr. „Update wird installiert. Nicht ausschalten!“',
    },
  },
};
export const EVENT = {
  fire: { n: 'Feueralarm', t: 12, s: 'Feueralarm! Alle rennen durcheinander.' },
  dark: { n: 'Stromausfall', t: 14, s: 'Stromausfall. Achte auf die Augen!' },
  cake: {
    n: 'Geburtstagskuchen',
    t: 26,
    s: 'Kuchen in der Küche! Leider hat es sich herumgesprochen.',
  },
};
export const DAY_TYPES = [
  { n: 'Normaler Tag', d: 'Der übliche Wahnsinn.', hp: 1, dm: 1, count: 1, v: 1, money: 1 },
  {
    n: 'Montag',
    d: 'Gegner halten mehr aus und schlagen härter zu.',
    hp: 1.18,
    dm: 1.15,
    count: 1.05,
    v: 1,
    money: 1.4,
  },
  {
    n: 'Quartalsabschluss',
    d: 'Mehr, zähere und schnellere Gegner.',
    hp: 1.5,
    dm: 1.25,
    count: 1.15,
    v: 1.05,
    money: 2,
  },
];
