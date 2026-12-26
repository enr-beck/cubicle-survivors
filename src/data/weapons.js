/* Waffen und Ausstattung. Namen und Beschreibungen stehen in src/lang/.
   requires: Erfolg zum Freischalten, formerly: Erfolg, der das vor Version 3 des Spielstands tat.
   since: erst ab diesem Datum in der täglichen Schicht, damit schon gespielte Tage dieselben Angebote behalten.
   Deshalb kommt Neues auch immer ans Ende der Liste.
   s: Werte je Stufe, die sechste ist die Beförderung. fields: was an welcher Stelle steht. Daraus entstehen beim
   Levelaufstieg die Angaben, was sich ändert, deshalb gehört hier alles hinein, was von der Stufe abhängt.
   cd: Pause in Sekunden, reach: Radius oder Reichweite, size: Radius des Geschosses, spin: Drehung pro Sekunde,
   targets: Gegner pro Biss. Dem Beamer fehlt die Dauer, weil er nie ausgeht.
   perSecond: Der Schaden gilt pro Sekunde statt pro Treffer. */

export const WEAP = {
  stapler: {
    i: 'stapler',
    mate: 'caffeine',
    fields: ['count', 'dmg', 'cd', 'pierce'],
    s: [
      [1, 10, 0.68, 0],
      [2, 10, 0.66, 0],
      [2, 14, 0.6, 1],
      [3, 15, 0.54, 1],
      [4, 17, 0.48, 2],
      [5, 22, 0.2, 4],
    ],
  },
  mugs: {
    i: 'mug',
    mate: 'thickskin',
    fields: ['count', 'dmg', 'reach', 'spin'],
    s: [
      [2, 10, 66, 2.9],
      [3, 11, 70, 2.9],
      [3, 15, 80, 2.9],
      [4, 17, 86, 2.9],
      [5, 20, 95, 2.9],
      [8, 30, 122, 3.6],
    ],
  },
  punch: {
    i: 'punch',
    mate: 'tiepin',
    fields: ['count', 'dmg', 'cd', 'pierce'],
    s: [
      [7, 10, 1.1, 1],
      [9, 11, 1.05, 1],
      [11, 13, 1, 1],
      [13, 16, 0.95, 1],
      [15, 20, 0.9, 1],
      [32, 25, 0.65, 2],
    ],
  },
  spill: {
    i: 'spill',
    perSecond: true,
    mate: 'fruit',
    fields: ['count', 'reach', 'dmg', 'duration'],
    s: [
      [1, 48, 18, 3.2],
      [1, 58, 20, 3.2],
      [2, 58, 22, 3.2],
      [2, 66, 30, 3.2],
      [3, 68, 36, 3.2],
      [4, 90, 52, 4],
    ],
  },
  chair: {
    i: 'chair',
    mate: 'sneakers',
    requires: 'crowd',
    fields: ['count', 'dmg', 'bounces', 'size'],
    s: [
      [1, 24, 1, 22],
      [1, 34, 1, 22],
      [2, 34, 2, 22],
      [2, 44, 3, 22],
      [3, 50, 3, 22],
      [3, 90, 5, 38],
    ],
  },
  mail: {
    i: 'cc',
    mate: 'magnet',
    requires: 'meeting',
    fields: ['reach', 'dmg', 'cd'],
    s: [
      [125, 14, 3.8],
      [148, 18, 3.7],
      [165, 23, 3.2],
      [188, 31, 3.1],
      [212, 38, 2.7],
      [310, 62, 1.9],
    ],
  },
  laser: {
    i: 'laser',
    mate: 'battery',
    requires: 'noon',
    fields: ['count', 'dmg', 'reach', 'duration'],
    s: [
      [1, 11, 190, 2.4],
      [1, 15, 210, 2.6],
      [2, 14, 210, 2.6],
      [2, 18, 235, 2.9],
      [3, 19, 255, 3.2],
      [4, 20, 330],
    ],
  },
  rubberband: {
    i: 'rubberband',
    mate: 'clipchain',
    requires: 'promoted',
    formerly: 'paperjam',
    fields: ['count', 'dmg', 'jumps', 'cd'],
    s: [
      [1, 17, 3, 1.1],
      [1, 21, 4, 1.1],
      [2, 20, 4, 1.1],
      [2, 25, 5, 1],
      [3, 27, 6, 0.95],
      [4, 30, 7, 0.55],
    ],
  },
  plant: {
    i: 'snap',
    mate: 'wateringcan',
    requires: 'manager',
    formerly: 'greenthumb',
    fields: ['count', 'dmg', 'reach', 'duration', 'targets'],
    s: [
      [1, 17, 100, 6, 3],
      [1, 23, 112, 7, 3],
      [2, 23, 112, 7, 3],
      [2, 31, 124, 8, 3],
      [3, 35, 134, 8, 3],
      [4, 42, 165, 10, 5],
    ],
  },
  /* count: Pfeile pro Salve. Die Superwaffe feuert ohne Salven in alle Richtungen. */
  blaster: {
    i: 'blaster',
    mate: 'magazine',
    requires: 'rush',
    since: '2027-01-01',
    fields: ['count', 'dmg', 'cd', 'bounces'],
    s: [
      [3, 11, 1.15, 1],
      [4, 12, 1.1, 1],
      [4, 15, 1.05, 2],
      [5, 17, 1, 2],
      [6, 20, 0.95, 3],
      [5, 24, 0.2, 2],
    ],
  },
  /* Die Superwaffe zieht Gegner auf dem Hinweg mit, siehe BOOMERANG. */
  briefcase: {
    i: 'salescase',
    mate: 'filecart',
    requires: 'fit',
    since: '2027-01-01',
    fields: ['count', 'dmg', 'cd', 'reach', 'size'],
    s: [
      [1, 24, 1.05, 220, 17],
      [1, 33, 1, 240, 17],
      [2, 33, 0.95, 240, 17],
      [2, 44, 0.9, 265, 17],
      [3, 48, 0.85, 280, 17],
      [4, 58, 0.65, 340, 26],
    ],
  },
};
export const EI = {
  mugs: 'thermo',
  chair: 'throne',
  laser: 'beamer',
  blaster: 'minigun',
  briefcase: 'trolley',
};
/* Flug des Aktenkoffers: out Sekunden bis zum Umkehrpunkt, zurück wird er um pull pro Sekunde schneller, höchstens speed.
   drag: Anteil seines Tempos, mit dem der Rollkoffer Gegner mitzieht. */
export const BOOMERANG = { out: 0.55, pull: 1500, speed: 640, drag: 0.85 };
/* gives: Wirkung je Stufe, in Prozent bei cd, dmg, v, armor (erlittener Schaden), mag, xp, duration, range und size (Geschosse),
   sonst als Anzahl oder Leben. blasterShots gilt für den Blaster, shots für Tacker und Gummiband. */
export const PASS = {
  caffeine: { i: 'pills', gives: { cd: -8 } },
  tiepin: { i: 'pin', gives: { dmg: 12 } },
  sneakers: { i: 'shoe', gives: { v: 8 } },
  thickskin: { i: 'skin', gives: { hp: 20, armor: -7 } },
  fruit: { i: 'fruit', gives: { regen: 0.5 } },
  magnet: { i: 'magnet', gives: { mag: 30, xp: 6 } },
  battery: {
    i: 'battery',
    gives: { duration: 12 },
    requires: 'noon',
  },
  clipchain: {
    i: 'clipchain',
    gives: { pierce: 1 },
    requires: 'promoted',
    formerly: 'paperjam',
  },
  wateringcan: {
    i: 'wateringcan',
    gives: { range: 8 },
    requires: 'manager',
    formerly: 'greenthumb',
  },
  magazine: {
    i: 'magazine',
    gives: { blasterShots: 1, shots: 0.5 },
    requires: 'rush',
    since: '2027-01-01',
  },
  filecart: {
    i: 'filecart',
    gives: { size: 10 },
    requires: 'fit',
    since: '2027-01-01',
  },
};

/* Kleine Boni ohne Obergrenze, wenn Waffen und Ausstattung nichts mehr hergeben.
   n: Wirkung je Stück, in Prozent oder als Leben */
export const EXTRAS = {
  praise: { i: 'star', n: 2, since: '2027-01-01' },
  shortcut: { i: 'shortcut', n: 1, since: '2027-01-01' },
  cookie: { i: 'cookie', n: 5, since: '2027-01-01' },
};
