/* Spielfiguren, Büro-Shop und Erfolge. Namen und Beschreibungen stehen in src/lang/. */

/* w: schaltet diese Waffe frei, g: Prämie, after: zählt erst, wenn dieser Erfolg geschafft ist */
export const ACHIEVEMENTS = {
  noon: { w: 'laser' },
  crowd: { w: 'chair' },
  promoted: { w: 'rubberband' },
  meeting: { w: 'mail' },
  manager: { w: 'plant' },
  rush: { w: 'blaster', after: 'manager' },
  paperjam: { g: 100 },
  greenthumb: { g: 200 },
  smokebreak: { g: 120 },
  cake: {
    g: 150,
  },
  paperless: { g: 200 },
  update: { g: 250 },
  triple: { g: 250 },
  worktorule: {
    g: 500,
  },
  quarter: { g: 500 },
  team: { g: 600 },
  allstaff: { g: 1000 },
};
/* hp: Leben, v: Tempo, mag: Sammelweite, cd: Ladezeit, dmg: Schaden,
   xp: Erfahrung, range: Reichweite, pay: Gehalt, regen: Heilung pro Sekunde, rolls: zusätzliches Mischen.
   unlock: Aufgabe mit der Startwaffe, 'promote' befördert sie, 'win' besiegt damit befördert den Boss um 17 Uhr */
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
};
/* Die Figuren der ersten Fassung. Der Erfolg „Teamgeist“ verlangt nur sie. */
export const FIRST_TEAM = ['hero', 'intern', 'janitor', 'it'];
export const UPGRADES = {
  cushion: { i: 'cushion', p: [60, 110, 180, 270, 380] },
  insoles: { i: 'shoe', p: [80, 160, 280] },
  glasses: { i: 'glasses', p: [80, 140, 220, 320, 440] },
  council: { i: 'mega', p: [70, 150, 260] },
  raise: { i: 'money', p: [120, 240, 400] },
  sicknote: {
    i: 'sicknote',
    p: [500],
  },
  veto: { i: 'veto', p: [200, 400, 700] },
  thermos: { i: 'thermos', p: [150, 300, 500] },
  nametag: { i: 'nametag', p: [100, 200, 350] },
  regular: { i: 'reserved', p: [600] },
  flextime: { i: 'timeclock', p: [600] },
  course: { i: 'certificate', p: [150, 300, 500] },
  protection: { i: 'shield', p: [200, 400, 700] },
  vouchers: { i: 'voucher', p: [120, 240, 400] },
};
