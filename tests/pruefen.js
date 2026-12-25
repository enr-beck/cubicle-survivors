/* Schnelle Prüfungen der Spielregeln: node tests/pruefen.js */
const assert = require('assert');
const test = require('./umgebung.js')();
require('./bot.js');

const tag = (j, m, t) => test.schicht(new Date(j, m - 1, t));
const angebote = schicht => {
  const still = () => [0, 0];
  still.manual = true;
  test.bot(still);
  test.reset(schicht);
  const p = test.s.p, liste = [];
  p.hp = p.mh = 1e6;
  for (let i = 0; i < 6; i++) {
    p.xp = p.need;
    test.update(1 / 30);
    assert.strictEqual(test.s.state, 'level');
    liste.push(test.deal.map(o => o.k).join('/'));
    test.choose(0);
  }
  return liste.join(' | ');
};
const leben = (ware, schicht) => {
  Object.assign(test.S, { wer: 'hero', tag: 0, ort: 'buero', erf: [], ware });
  test.reset(schicht);
  return test.s.p.mh;
};

const PRUEFUNGEN = {
  'Tägliche Schicht: gleiches Datum, gleiche Bedingungen'() {
    assert.deepStrictEqual(tag(2027, 3, 3), tag(2027, 3, 3));
  },
  'Tägliche Schicht: Montag und Quartalsende werden erkannt'() {
    assert.strictEqual(tag(2027, 1, 4).tag, 1);
    assert.strictEqual(tag(2027, 1, 5).tag, 0);
    for (const [m, t] of [[3, 31], [6, 30], [9, 30], [12, 31]]) assert.strictEqual(tag(2027, m, t).tag, 2);
  },
  'Tägliche Schicht: gleiche Upgrade-Angebote am selben Tag, andere am nächsten'() {
    assert.strictEqual(angebote(tag(2027, 3, 3)), angebote(tag(2027, 3, 3)));
    assert.notStrictEqual(angebote(tag(2027, 3, 3)), angebote(tag(2027, 3, 4)));
  },
  'Shop-Käufe wirken im normalen Tag, aber nicht in der täglichen Schicht'() {
    assert(leben({ kissen: 5 }) > leben({}));
    assert.strictEqual(leben({ kissen: 5 }, tag(2027, 3, 3)), leben({}, tag(2027, 3, 3)));
  },
  'Der Bot spielt in beiden Stockwerken einen Tag ohne Absturz zu Ende'() {
    for (const ort of ['buero', 'server']) {
      Object.assign(test.S, { wer: 'hero', tag: 0, ort, erf: ['chef'], ware: {} });
      const r = spiele(true);
      assert(r.sekunden > 30, `${ort}: schon nach ${r.sekunden} s vorbei`);
      assert.strictEqual(test.s.state, 'end');
    }
  },
};

let fehler = 0;
for (const [name, f] of Object.entries(PRUEFUNGEN)) {
  try { f(); console.log('ok      ' + name); }
  catch (e) { fehler++; console.log('FEHLER  ' + name + '\n        ' + e.message.split('\n').join('\n        ')); }
}
process.exitCode = fehler ? 1 : 0;
