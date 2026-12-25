/* Spielfiguren, Büro-Shop und Erfolge. */

export const ACHIEVEMENTS = {
  noon: { n: 'Mittagspause', d: 'Halte bis 12:00 Uhr durch.', w: 'laser' },
  paperjam: { n: 'Papierstau behoben', d: 'Besiege den Drucker.', w: 'rubberband' },
  greenthumb: { n: 'Grüner Daumen', d: 'Erreiche Level 20 in einer Runde.', w: 'plant' },
  promoted: { n: 'Karriereleiter', d: 'Befördere eine Waffe.', g: 100 },
  smokebreak: { n: 'Nichtraucherpause', d: 'Überstehe einen Feueralarm ohne Schaden.', g: 120 },
  cake: {
    n: 'Kein Stück abgegeben',
    d: 'Iss 30 Leben vom Kuchen, bevor ein Gegner etwas abbekommt.',
    g: 150,
  },
  paperless: { n: 'Papierlos', d: 'Besiege den Drucker, ohne getroffen zu werden.', g: 200 },
  manager: { n: 'Endlich Feierabend', d: 'Besiege den Chef.', g: 200 },
  triple: { n: 'Vetternwirtschaft', d: 'Befördere drei Waffen in einer Runde.', g: 250 },
  worktorule: {
    n: 'Dienst nach Vorschrift',
    d: 'Besiege den Chef mit höchstens zwei Waffen.',
    g: 500,
  },
  quarter: { n: 'Schwarze Zahlen', d: 'Überstehe den Quartalsabschluss.', g: 500 },
  team: { n: 'Teamgeist', d: 'Besiege den Chef mit allen vier Figuren.', g: 600 },
};
export const CHARACTERS = {
  hero: {
    n: 'Sachbearbeiter',
    c: '#ffd94a',
    w: 'stapler',
    hp: 100,
    v: 1,
    d: 'Startet mit dem Tacker. Kann alles ein bisschen.',
  },
  intern: {
    n: 'Praktikantin',
    c: '#ff9dae',
    w: 'mugs',
    hp: 75,
    v: 1.18,
    mag: 1.3,
    price: 250,
    d: 'Startet mit Kaffeetassen. Sehr schnell, sammelt weiter, hält weniger aus.',
  },
  janitor: {
    n: 'Hausmeister',
    c: '#9fe0d0',
    w: 'chair',
    hp: 150,
    v: 0.88,
    arm: 0.9,
    price: 400,
    d: 'Startet mit dem Bürostuhl. Langsam, aber kaum kleinzukriegen.',
  },
  it: {
    n: 'IT-Kollegin',
    c: '#c9b5ea',
    w: 'mail',
    hp: 85,
    v: 1,
    cd: 0.86,
    price: 600,
    d: 'Startet mit der Rundmail. Ihre Waffen laden schneller.',
  },
};
export const UPGRADES = {
  cushion: { n: 'Sitzkissen', i: 'cushion', d: '8 mehr Leben', p: [60, 110, 180, 270, 380] },
  insoles: { n: 'Weiche Einlagen', i: 'shoe', d: '3 % schneller laufen', p: [80, 160, 280] },
  glasses: { n: 'Lesebrille', i: 'glasses', d: '4 % mehr Schaden', p: [80, 140, 220, 320, 440] },
  council: { n: 'Betriebsrat', i: 'mega', d: 'Einmal mehr neu mischen', p: [70, 150, 260] },
  raise: { n: 'Gehaltserhöhung', i: 'money', d: '10 % mehr Gehalt', p: [120, 240, 400] },
  sicknote: {
    n: 'Krankenschein',
    i: 'sicknote',
    d: 'Rettet dich einmal pro Tag vor dem Burnout',
    p: [500],
  },
};
