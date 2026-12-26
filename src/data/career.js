/* Spielfiguren, Büro-Shop und Erfolge. Namen und Beschreibungen stehen in src/lang/. */

/* w: schaltet diese Waffe frei, g: Prämie (braucht ein Bild in src/graphics/badges.js), after: zählt erst, wenn dieser Erfolg geschafft ist */
export const ACHIEVEMENTS = {
  noon: { w: 'laser' },
  crowd: { w: 'chair' },
  promoted: { w: 'rubberband' },
  meeting: { w: 'mail' },
  manager: { w: 'plant' },
  rush: { w: 'blaster', after: 'manager' },
  fit: { w: 'briefcase' },
  paperjam: { g: 100 },
  greenthumb: { g: 200 },
  smokebreak: { g: 120 },
  cake: {
    g: 150,
  },
  paperless: { g: 200 },
  update: { g: 250 },
  canteen: { g: 300 },
  triple: { g: 250 },
  worktorule: {
    g: 500,
  },
  quarter: { g: 500 },
  team: { g: 600 },
  allstaff: { g: 1000 },
};
/* hp: Leben, v: Tempo, mag: Sammelweite, cd: Ladezeit, dmg: Schaden,
   xp: Erfahrung, range: Reichweite, pay: Gehalt, regen: Heilung pro Sekunde, rolls: zusätzliches Mischen,
   weapons und gear: Plätze für Waffen und Ausstattung, wenn es nicht SLOTS sind.
   unlock: Aufgabe mit der Startwaffe, 'promote' befördert sie, 'win' besiegt damit befördert den Boss um 17 Uhr */
export const SLOTS = 4;
export const CHARACTERS = {
  hero: {
    c: '#ffd94a',
    w: 'stapler',
    hp: 100,
    v: 1,
  },
  intern: {
    c: '#ff9dae',
    w: 'mugs',
    hp: 85,
    v: 1.18,
    mag: 1.3,
    xp: 1.1,
    unlock: 'promote',
  },
  accountant: {
    c: '#f0b98d',
    w: 'punch',
    hp: 90,
    v: 1,
    dmg: 1.2,
    pay: 1.25,
    unlock: 'promote',
  },
  barista: {
    c: '#c3dc9a',
    w: 'spill',
    hp: 100,
    v: 0.92,
    regen: 0.8,
    unlock: 'promote',
  },
  janitor: {
    c: '#9fe0d0',
    w: 'chair',
    hp: 130,
    v: 0.88,
    unlock: 'win',
  },
  it: {
    c: '#c9b5ea',
    w: 'mail',
    hp: 85,
    v: 1,
    cd: 0.86,
    unlock: 'win',
  },
  lead: {
    c: '#a9cdf0',
    w: 'laser',
    hp: 100,
    v: 1,
    dmg: 1.25,
    xp: 0.85,
    unlock: 'win',
  },
  apprentice: {
    c: '#ffc48a',
    w: 'rubberband',
    hp: 65,
    v: 1.24,
    rolls: 1,
    unlock: 'win',
  },
  gardener: {
    c: '#f2e08a',
    w: 'plant',
    hp: 100,
    v: 1,
    range: 1.25,
    cd: 1.2,
    unlock: 'win',
  },
  student: {
    c: '#e3c7a0',
    w: 'blaster',
    hp: 100,
    v: 1,
    cd: 0.75,
    dmg: 0.85,
    unlock: 'win',
  },
  salesrep: {
    c: '#b8c6da',
    w: 'briefcase',
    hp: 100,
    v: 1,
    weapons: 5,
    gear: 3,
    unlock: 'win',
  },
};
/* Die Figuren der ersten Fassung. Der Erfolg „Teamgeist“ verlangt nur sie. */
export const FIRST_TEAM = ['hero', 'intern', 'janitor', 'it'];
/* Preise der Stufen: Jede kostet gleich viel mehr als die vorige, zusammen etwa total. Gerundet auf 5 €. */
const rising = (total, levels) =>
  Array.from(
    { length: levels },
    (_, i) => Math.round((((i + 1) / ((levels * (levels + 1)) / 2)) * total) / 5) * 5,
  );
/* Der Büro-Shop. Was ein Upgrade zusammen kostet, richtet sich nach seinem Nutzen, siehe planning/decisions.md.
   Wer Stufen oder Preise ändert, rechnet alte Spielstände in src/save.js um. */
export const UPGRADES = {
  cushion: { i: 'cushion', p: rising(1900, 10) },
  insoles: { i: 'shoe', p: rising(700, 10) },
  glasses: { i: 'glasses', p: rising(3000, 10) },
  council: { i: 'mega', p: rising(1100, 3) },
  raise: { i: 'money', p: rising(3900, 10) },
  sicknote: { i: 'sicknote', p: [3500] },
  veto: { i: 'veto', p: rising(1100, 2) },
  thermos: { i: 'thermos', p: rising(500, 10) },
  nametag: { i: 'nametag', p: rising(1600, 10) },
  regular: { i: 'reserved', p: [3100] },
  flextime: { i: 'timeclock', p: [1800] },
  course: { i: 'certificate', p: rising(1200, 10) },
  protection: { i: 'shield', p: rising(700, 10) },
  vouchers: { i: 'voucher', p: rising(900, 10) },
};
