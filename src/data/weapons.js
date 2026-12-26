/* Waffen und Ausstattung. Namen und Beschreibungen stehen in src/lang/.
   requires: Erfolg zum Freischalten, formerly: Erfolg, der das vor Version 3 des Spielstands tat.
   since: erst ab diesem Datum in der täglichen Schicht, damit schon gespielte Tage dieselben Angebote behalten.
   Deshalb kommt Neues auch immer ans Ende der Liste.
   s: Werte je Stufe, zuerst Anzahl und Schaden. Wo das nicht stimmt, sagen count und damage, an welcher Stelle sie stehen.
   perSecond: Der Schaden gilt pro Sekunde statt pro Treffer. */

export const WEAP = {
  stapler: {
    i: 'stapler',
    mate: 'caffeine',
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
    s: [
      [2, 10, 66],
      [3, 11, 70],
      [3, 15, 80],
      [4, 17, 86],
      [5, 20, 95],
      [8, 30, 122],
    ],
  },
  punch: {
    i: 'punch',
    mate: 'tiepin',
    s: [
      [7, 10, 1.1],
      [9, 11, 1.05],
      [11, 13, 1],
      [13, 16, 0.95],
      [15, 20, 0.9],
      [32, 25, 0.65],
    ],
  },
  spill: {
    i: 'spill',
    damage: 2,
    perSecond: true,
    mate: 'fruit',
    s: [
      [1, 48, 18],
      [1, 58, 20],
      [2, 58, 22],
      [2, 66, 30],
      [3, 68, 36],
      [4, 90, 52],
    ],
  },
  chair: {
    i: 'chair',
    mate: 'sneakers',
    requires: 'crowd',
    s: [
      [1, 24, 1],
      [1, 34, 1],
      [2, 34, 2],
      [2, 44, 3],
      [3, 50, 3],
      [3, 90, 5],
    ],
  },
  mail: {
    i: 'cc',
    count: null,
    mate: 'magnet',
    requires: 'meeting',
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
    s: [
      [1, 11, 190, 2.4],
      [1, 15, 210, 2.6],
      [2, 14, 210, 2.6],
      [2, 18, 235, 2.9],
      [3, 19, 255, 3.2],
      [4, 20, 330, 9],
    ],
  },
  rubberband: {
    i: 'rubberband',
    mate: 'clipchain',
    requires: 'promoted',
    formerly: 'paperjam',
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
    s: [
      [1, 17, 100, 6],
      [1, 23, 112, 7],
      [2, 23, 112, 7],
      [2, 31, 124, 8],
      [3, 35, 134, 8],
      [4, 42, 165, 10],
    ],
  },
  /* Pfeile pro Salve, Schaden, Pause, Abpraller. Die Superwaffe feuert ohne Salven in alle Richtungen. */
  blaster: {
    i: 'blaster',
    mate: 'magazine',
    requires: 'rush',
    since: '2027-01-01',
    s: [
      [3, 11, 1.15, 1],
      [4, 12, 1.1, 1],
      [4, 15, 1.05, 2],
      [5, 17, 1, 2],
      [6, 20, 0.95, 3],
      [5, 24, 0.2, 2],
    ],
  },
  /* Koffer, Schaden, Pause, Wurfweite. Die Superwaffe zieht Gegner auf dem Hinweg mit, siehe BOOMERANG. */
  briefcase: {
    i: 'salescase',
    mate: 'filecart',
    requires: 'fit',
    since: '2027-01-01',
    s: [
      [1, 24, 1.05, 220],
      [1, 33, 1, 240],
      [2, 33, 0.95, 240],
      [2, 44, 0.9, 265],
      [3, 48, 0.85, 280],
      [4, 58, 0.65, 340],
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
