/* Requests of the boss: three times a day the phone rings, and the player accepts or refuses what the boss wants.
   Texts are in src/lang/, the rules in src/game/requests.ts. */
import type { RequestValues } from '../types.ts';

/* t: how many seconds a request lasts. What applies during that time:
   crowd: factor for how many enemies come, speed: factor for how fast they are,
   load: factor for how fast weapons reload, noRoll: no dodge roll,
   strict: the first hit ends the request, dm: factor for the damage to the player,
   elite: an elite enemy comes and has to be defeated in time.
   reward: see REWARD */
const requests = {
  rush: { t: 60, crowd: 2, reward: 'note' },
  hurry: { t: 45, speed: 1.3, reward: 'lunch' },
  austerity: { t: 45, load: 0.5, reward: 'pay' },
  sitting: { t: 60, noRoll: true, reward: 'shuffles' },
  spotless: { t: 30, strict: true, dm: 2, reward: 'note' },
  client: { t: 45, elite: true, reward: 'note' },
} satisfies Record<string, RequestValues>;
export const REQUESTS: Record<keyof typeof requests, RequestValues> = requests;

/* pay: base value, more on higher floors like the rest of the pay. rolls and vetoes: reshuffles and dismissals.
   note: a pick as when levelling up, and lunch: full health, need no value */
export const REWARD = { pay: 90, rolls: 2, vetoes: 1 };

/* When the phone rings, in seconds of play. While a boss is still around it waits, but no longer than until last:
   every request has to be over before the next boss. */
export const CALLS = [
  { from: 95, to: 112, last: 117 },
  { from: 228, to: 285, last: 297 },
  { from: 395, to: 410, last: 417 },
];
/* It rings this many seconds before the boss is on the line */
export const RINGING = 2.5;
/* With a crowd there are never more enemies around at the same time than this because of the request */
export const CROWD_LIMIT = 450;
