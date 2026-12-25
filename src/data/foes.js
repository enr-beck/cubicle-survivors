/* Gegner und ihre Sprüche. */

export const FOE = {
  note: { hp: 9, v: 66, dm: 6, r: 13, xp: 1 },
  mail: { hp: 13, v: 98, dm: 7, r: 14, xp: 1, fly: 1 },
  binder: { hp: 44, v: 46, dm: 12, r: 19, xp: 3 },
  phone: { hp: 32, v: 54, dm: 8, r: 17, xp: 3 },
  cal: { hp: 58, v: 52, dm: 12, r: 20, xp: 4 },
  mini: { hp: 14, v: 88, dm: 6, r: 10, xp: 1 },
  xls: {
    hp: 50,
    v: 46,
    dm: 11,
    r: 18,
    xp: 4,
    intro: 'Excel-Tabelle! Sie zerfällt in fliegende Zellen.',
  },
  consultant: {
    hp: 42,
    v: 58,
    dm: 6,
    r: 15,
    xp: 6,
    cap: 2,
    intro: 'Der Berater treibt alle an. Schalte ihn zuerst aus!',
  },
  chatterbox: {
    hp: 56,
    v: 70,
    dm: 5,
    r: 16,
    xp: 6,
    cap: 2,
    intro: 'Der Quasselkollege hält dich auf. Bloß weg!',
  },
  printer: { hp: 950, v: 46, dm: 15, r: 46, xp: 40, boss: 'Der Drucker (Papierstau)' },
  meeting: { hp: 3600, v: 50, dm: 22, r: 54, xp: 80, boss: 'Das Meeting' },
  error: { hp: 9, v: 70, dm: 6, r: 13, xp: 1 },
  update: { hp: 18000, v: 54, dm: 24, r: 50, xp: 120, boss: 'Das Zwangs-Update' },
  manager: { hp: 20000, v: 62, dm: 26, r: 42, xp: 120, boss: 'Der Chef' },
};
export const CHATTER = [
  'Also, am Wochenende …',
  'Weißt du, wen ich traf?',
  'Apropos Urlaub …',
  'Und dann sagt der …',
  'Hast du kurz? Also …',
];
export const TALK = [
  'Hast du kurz Zeit?',
  'Nur eine Kleinigkeit!',
  'Das brauche ich bis gestern.',
  'Wir sind hier wie eine Familie.',
  'Kannst du Samstag?',
  'Halber Tag Urlaub heute?',
];
