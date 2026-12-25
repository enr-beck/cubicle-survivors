/* Der Bot spielt einen Arbeitstag zu Ende, tests/check.js startet das je Stockwerk in einem eigenen Prozess:
   node tests/day.js <Stockwerk> <Sprache> */
import assert from 'node:assert';
import load from './environment.js';

const [place, language] = process.argv.slice(2);
const test = await load();
await import('./bot.js');
const { setLanguage } = await import('../src/i18n.js');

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
