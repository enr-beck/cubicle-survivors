/* Schnelle Prüfungen der Spielregeln: node tests/check.js */
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import load from './environment.js';

/* Ein Spielstand, wie ihn das Spiel vor der Umstellung auf englische Bezeichner gespeichert hat. */
const OLD_SAVE = {
  geld: 321,
  ware: { kissen: 2, sohlen: 1, brille: 3, rat: 1, lohn: 2, schein: 1 },
  da: ['hero', 'prakti', 'haus', 'it'],
  wer: 'haus',
  tag: 1,
  frei: 2,
  erf: [
    'mittag',
    'stau',
    'daumen',
    'befoerdert',
    'rauch',
    'kuchen',
    'papierlos',
    'chef',
    'drei',
    'dienst',
    'quartal',
    'alle',
  ],
  siege: ['hero', 'prakti'],
  ort: 'server',
  schicht: { d: '2026-12-25', text: 'Ergebnis', p: 1234, n: 2 },
};
const NEW_SAVE = {
  money: 321,
  upgrades: { cushion: 2, insoles: 1, glasses: 3, council: 1, raise: 2, sicknote: 1 },
  owned: ['hero', 'intern', 'janitor', 'it'],
  character: 'janitor',
  day: 1,
  maxDay: 2,
  achievements: [
    'noon',
    'paperjam',
    'greenthumb',
    'promoted',
    'smokebreak',
    'cake',
    'paperless',
    'manager',
    'triple',
    'worktorule',
    'quarter',
    'team',
  ],
  winners: ['hero', 'intern'],
  place: 'server',
  shift: { d: '2026-12-25', text: 'Ergebnis', p: 1234, n: 2 },
};
const OLD_KEY = 'feierabend-karriere',
  NEW_KEY = 'cubicle-survivors-career';

const storage = {};
const test = await load(undefined, storage);
await import('./bot.js');
const { loadCareer } = await import('../src/save.js');
const { LANGUAGES, setLanguage } = await import('../src/i18n.js');
const { shareText } = await import('../src/ui/result.js');
const WEAPONS = await import('../src/data/weapons.js');
const CAREER = await import('../src/data/career.js');
const DAYS = await import('../src/data/days.js');
const { bossAt, daySection } = await import('../src/game/schedule.js');
const { FOE } = await import('../src/data/foes.js');
const { ART } = await import('../src/graphics/art.js');
const { findEyes } = await import('../src/graphics/primitives.js');

/* Lädt den Spielstand so, als stünden nur diese Einträge im Browserspeicher. */
const loadSave = (entries) => {
  for (const k in storage) delete storage[k];
  Object.assign(storage, entries);
  return loadCareer();
};

/* Aufbau eines Textbaums: alle Pfade mit Art des Eintrags, bei Funktionen mit Anzahl der Werte */
const outline = (o, path = '') =>
  typeof o === 'object'
    ? Object.keys(o).flatMap((k) => outline(o[k], path + '/' + k))
    : [path + ' ' + typeof o + (typeof o === 'function' ? o.length : o === '' ? ' leer' : '')];

const day = (j, m, t) => test.dailyShift(new Date(j, m - 1, t));
const offersFor = (shift) => {
  const idle = () => [0, 0];
  idle.manual = true;
  test.bot(idle);
  test.reset(shift);
  const p = test.s.p,
    list = [];
  p.hp = p.mh = 1e6;
  for (let i = 0; i < 6; i++) {
    p.xp = p.need;
    test.update(1 / 30);
    assert.strictEqual(test.s.state, 'level');
    list.push(test.deal.map((o) => o.k).join('/'));
    test.choose(0);
  }
  return list.join(' | ');
};
const maxHealth = (upgrades, shift) => {
  Object.assign(test.S, { character: 'hero', day: 0, place: 'office', achievements: [], upgrades });
  test.reset(shift);
  return test.s.p.mh;
};

const CHECKS = {
  'Spielstand: alte Stände mit deutschen Namen werden vollständig übernommen'() {
    assert.deepStrictEqual(loadSave({ [OLD_KEY]: JSON.stringify(OLD_SAVE) }), NEW_SAVE);
    assert.strictEqual(storage[OLD_KEY], JSON.stringify(OLD_SAVE));
  },
  'Spielstand: neue Stände werden unverändert geladen und haben Vorrang'() {
    const saved = JSON.stringify(NEW_SAVE);
    assert.deepStrictEqual(loadSave({ [NEW_KEY]: saved }), NEW_SAVE);
    const old = JSON.stringify({ ...OLD_SAVE, geld: 1 });
    assert.deepStrictEqual(loadSave({ [OLD_KEY]: old, [NEW_KEY]: saved }), NEW_SAVE);
  },
  'Tägliche Schicht: gleiches Datum, gleiche Bedingungen'() {
    assert.deepStrictEqual(day(2027, 3, 3), day(2027, 3, 3));
  },
  'Tägliche Schicht: Montag und Quartalsende werden erkannt'() {
    assert.strictEqual(day(2027, 1, 4).day, 1);
    assert.strictEqual(day(2027, 1, 5).day, 0);
    for (const [m, t] of [
      [3, 31],
      [6, 30],
      [9, 30],
      [12, 31],
    ])
      assert.strictEqual(day(2027, m, t).day, 2);
  },
  'Tägliche Schicht: gleiche Upgrade-Angebote am selben Tag, andere am nächsten'() {
    assert.strictEqual(offersFor(day(2027, 3, 3)), offersFor(day(2027, 3, 3)));
    assert.notStrictEqual(offersFor(day(2027, 3, 3)), offersFor(day(2027, 3, 4)));
  },
  'Shop-Käufe wirken im normalen Tag, aber nicht in der täglichen Schicht'() {
    assert(maxHealth({ cushion: 5 }) > maxHealth({}));
    assert.strictEqual(maxHealth({ cushion: 5 }, day(2027, 3, 3)), maxHealth({}, day(2027, 3, 3)));
  },
  'Stromausfall: Bei jedem Gegner leuchten Augen innerhalb seiner Zeichnung'() {
    const canvas = document.createElement('canvas').getContext('2d');
    for (const k in FOE) {
      const [w, h, paint] = ART[k],
        found = findEyes(() => paint(canvas, 1));
      assert(found.length >= 2, k);
      for (const { x, y, r } of found)
        assert(Math.abs(x) + r <= w / 2 && y + r <= 0 && y - r >= -h, k);
    }
  },
  'Sprachen: Deutsch und Englisch haben dieselben Texte'() {
    const { locale: _, ...de } = LANGUAGES.de,
      { locale: __, ...en } = LANGUAGES.en;
    assert.deepStrictEqual(outline(en).sort(), outline(de).sort());
    assert(!outline(de).some((k) => k.endsWith('leer')));
    assert.doesNotMatch(JSON.stringify(en), /[äöüÄÖÜß„]/);
  },
  'Sprachen: Zu allen Spieldaten und Beschriftungen gibt es Texte'() {
    const { de } = LANGUAGES,
      same = (texts, data) => assert.deepStrictEqual(Object.keys(texts), Object.keys(data));
    same(de.weapons, WEAPONS.WEAP);
    for (const k in WEAPONS.WEAP)
      assert.strictEqual(de.weapons[k].levels.length, WEAPONS.WEAP[k].s.length);
    same(de.gear, WEAPONS.PASS);
    same(de.characters, CAREER.CHARACTERS);
    same(de.upgrades, CAREER.UPGRADES);
    same(de.achievements, CAREER.ACHIEVEMENTS);
    same(de.places, DAYS.PLACES);
    same(de.events, DAYS.EVENT);
    same(de.days, DAYS.DAY_TYPES);
    same(de.hours, DAYS.DAY);
    assert.deepStrictEqual(
      Object.keys(de.bosses).sort(),
      Object.keys(FOE)
        .filter((k) => FOE[k].boss)
        .sort(),
    );
    const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
    for (const [, k] of html.matchAll(/data-(?:text|label)="(\w+)"/g)) assert(de.ui[k], k);
  },
  'Sprachen: Die Wahl wird gespeichert und ändert die tägliche Schicht nicht'() {
    const shift = day(2027, 3, 3),
      offers = offersFor(shift);
    try {
      setLanguage('en');
      assert.strictEqual(storage['cubicle-survivors-language'], 'en');
      assert.deepStrictEqual(day(2027, 3, 3), shift);
      assert.strictEqual(offersFor(shift), offers);
    } finally {
      setLanguage('de');
    }
  },
  'Sprachen: Das Ergebnis der täglichen Schicht erscheint in der gewählten Sprache'() {
    const shift = { d: '2027-03-03', p: 6543, n: 3, run: { t: 490, k: 1234, won: true, n: 2 } };
    assert.deepStrictEqual(loadSave({ [NEW_KEY]: JSON.stringify({ shift }) }).shift, shift);
    try {
      assert.match(
        shareText(shift),
        /^Feierabend: Cubicle Survivors\nTägliche Schicht 3\.3\.2027\n/,
      );
      assert.match(shareText(shift), /🟩{8}🏆\nFeierabend um 17:10 Uhr, 1\.234 erledigt\n6\.543 /u);
      setLanguage('en');
      assert.match(shareText(shift), /^Feierabend: Cubicle Survivors\nDaily shift, 3 Mar 2027\n/);
      assert.match(shareText(shift), /Clocked out at 17:10, 1,234 dealt with\n6,543 points/);
      assert.strictEqual(shareText(NEW_SAVE.shift), 'Ergebnis');
    } finally {
      setLanguage('de');
    }
  },
  'Fortschrittsbalken: Er zeigt genau die Bosse, die dann auch erscheinen'() {
    const idle = () => [0, 0];
    idle.manual = true;
    test.bot(idle);
    for (const [place, last] of [
      ['office', 'manager'],
      ['server', 'update'],
    ]) {
      const { from, to, bosses } = daySection(0, place, false);
      assert.deepStrictEqual([from, to], [0, 480]);
      assert.deepStrictEqual(
        bosses.map((b) => [b.k, b.t]),
        [
          ['printer', 180],
          ['meeting', 360],
          [last, 480],
        ],
      );
      Object.assign(test.S, { character: 'hero', day: 0, place });
      for (let m = 1; m <= 12; m++) {
        test.reset();
        test.at(m * 60);
        test.update(1 / 30);
        const expected = bossAt(m, place);
        if (expected === 'random') assert(test.s.boss, `kein Boss in Minute ${m}`);
        else assert.strictEqual(test.s.boss?.k ?? null, expected);
      }
    }
  },
  'Fortschrittsbalken: In den Überstunden zählt er bis zum nächsten zufälligen Boss'() {
    const next = (T, won) => {
      const { from, to, bosses } = daySection(T, 'office', won);
      return [from, to, ...bosses.map((b) => b.k + b.t)];
    };
    assert.deepStrictEqual(next(500, true), [480, 600, 'random600']);
    assert.deepStrictEqual(next(600, true), [600, 720, 'random720']);
    /* solange der Chef noch steht, bleibt der Arbeitstag zu sehen */
    assert.strictEqual(next(500, false)[1], 480);
    assert.deepStrictEqual(next(610, false), [600, 720, 'random720']);
  },
  'Der Bot spielt in beiden Stockwerken und Sprachen einen Tag ohne Absturz zu Ende'() {
    for (const [place, language] of [
      ['office', 'de'],
      ['server', 'en'],
    ]) {
      setLanguage(language);
      Object.assign(test.S, {
        character: 'hero',
        day: 0,
        place,
        achievements: ['manager'],
        upgrades: {},
      });
      const r = playDay(true);
      assert(r.seconds > 30, `${place}: schon nach ${r.seconds} s vorbei`);
      assert.strictEqual(test.s.state, 'end');
    }
    setLanguage('de');
  },
};

let failures = 0;
for (const [name, f] of Object.entries(CHECKS)) {
  try {
    f();
    console.log('ok      ' + name);
  } catch (e) {
    failures++;
    console.log('FEHLER  ' + name + '\n        ' + e.message.split('\n').join('\n        '));
  }
}
process.exitCode = failures ? 1 : 0;
