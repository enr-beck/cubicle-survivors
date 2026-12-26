/* The bot plays a workday to the end, tests/check.js starts this for each floor in a process of its own:
   node tests/day.js <floor> <language> */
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
assert(r.seconds > 30, `${place}: already over after ${r.seconds} s`);
assert.strictEqual(test.s.state, 'end');
