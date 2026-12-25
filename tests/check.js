/* Schnelle Prüfungen der Spielregeln: node tests/check.js */
import assert from 'node:assert';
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
const loadSave = async (storage) => JSON.parse(JSON.stringify((await load(undefined, storage)).S));
const oldStorage = { [OLD_KEY]: JSON.stringify(OLD_SAVE) };
const fromOld = await loadSave(oldStorage);
const fromNew = await loadSave({ [NEW_KEY]: JSON.stringify(NEW_SAVE) });
const fromBoth = await loadSave({
  [OLD_KEY]: JSON.stringify({ ...OLD_SAVE, geld: 1 }),
  [NEW_KEY]: JSON.stringify(NEW_SAVE),
});

const test = await load();
await import('./bot.js');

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
    assert.deepStrictEqual(fromOld, NEW_SAVE);
    assert.strictEqual(oldStorage[OLD_KEY], JSON.stringify(OLD_SAVE));
  },
  'Spielstand: neue Stände werden unverändert geladen und haben Vorrang'() {
    assert.deepStrictEqual(fromNew, NEW_SAVE);
    assert.deepStrictEqual(fromBoth, NEW_SAVE);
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
  'Der Bot spielt in beiden Stockwerken einen Tag ohne Absturz zu Ende'() {
    for (const place of ['office', 'server']) {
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
