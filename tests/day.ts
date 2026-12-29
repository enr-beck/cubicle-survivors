/* The bot plays a workday to the end, tests/check.ts starts this for each floor in a process of its own:
   node tests/day.ts <floor> <language> */
import assert from 'node:assert';
import type { Language } from '../src/i18n.ts';
import type { PlaceId } from '../src/types.ts';
import load from './environment.ts';

const [place, language] = process.argv.slice(2) as [PlaceId, Language];
const test = await load();
await import('./bot.ts');
const { setLanguage } = await import('../src/i18n.ts');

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
