/* Spielfiguren, Büro-Shop und Erfolge. Namen und Beschreibungen stehen in src/lang/. */

export const ACHIEVEMENTS = {
  noon: { w: 'laser' },
  paperjam: { w: 'rubberband' },
  greenthumb: { w: 'plant' },
  promoted: { g: 100 },
  smokebreak: { g: 120 },
  cake: {
    g: 150,
  },
  paperless: { g: 200 },
  manager: { g: 200 },
  triple: { g: 250 },
  worktorule: {
    g: 500,
  },
  quarter: { g: 500 },
  team: { g: 600 },
};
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
    hp: 75,
    v: 1.18,
    mag: 1.3,
    price: 250,
  },
  janitor: {
    c: '#9fe0d0',
    w: 'chair',
    hp: 150,
    v: 0.88,
    arm: 0.9,
    price: 400,
  },
  it: {
    c: '#c9b5ea',
    w: 'mail',
    hp: 85,
    v: 1,
    cd: 0.86,
    price: 600,
  },
};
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
};
