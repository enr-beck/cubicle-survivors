/* Gegner. Namen und Sprüche stehen in src/lang/. */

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
  },
  consultant: {
    hp: 42,
    v: 58,
    dm: 6,
    r: 15,
    xp: 6,
    cap: 2,
  },
  chatterbox: {
    hp: 56,
    v: 70,
    dm: 5,
    r: 16,
    xp: 6,
    cap: 2,
  },
  printer: { hp: 950, v: 46, dm: 15, r: 46, xp: 40, boss: true },
  meeting: { hp: 3600, v: 50, dm: 22, r: 54, xp: 80, boss: true },
  /* nur im Serverraum: Serverschrank statt Drucker, Hacker statt Meeting */
  cabinet: { hp: 950, v: 44, dm: 15, r: 46, xp: 40, boss: true },
  hacker: { hp: 3600, v: 56, dm: 20, r: 40, xp: 80, boss: true },
  error: { hp: 9, v: 70, dm: 6, r: 13, xp: 1 },
  update: { hp: 18000, v: 54, dm: 24, r: 50, xp: 120, boss: true },
  manager: { hp: 20000, v: 62, dm: 26, r: 42, xp: 120, boss: true },
};
