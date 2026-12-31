/* Requests of the boss: the phone rings, the player accepts or refuses, and whoever manages it gets a reward.
   Values are in src/data/requests.ts, the screen for it is src/ui/call.ts. */
import { CALLS, REQUESTS, REWARD, RINGING } from '../data/requests.ts';
import { texts, euro } from '../i18n.ts';
import { sfx } from '../sound.ts';
import { game } from '../state.ts';
import { txt } from './combat.ts';
import { say } from './messages.ts';
import { spawnElite } from './overload.ts';
import { requestPay } from './request-texts.ts';
import type { RequestId } from '../types.ts';

/* When the phone rings today and what the boss will want, never the same twice. All of it is drawn at the start,
   so in the daily shift it is the same for everyone. calls: when, the work week has times of its own */
export function planCalls(random: () => number, calls = CALLS) {
  const open = Object.keys(REQUESTS);
  return calls.map(({ from, to, last }) => ({
    k: open.splice(Math.floor(random() * open.length), 1)[0]!,
    t: from + random() * (to - from),
    last,
  }));
}

/* The player has decided. The screen changes in src/ui/call.ts. */
export function answerRequest(yes: boolean) {
  const q = game.request;
  if (q?.status !== 'asking') return;
  if (!yes) {
    game.request = null;
    say(texts.requests.refused);
    return;
  }
  game.accepted++;
  const { t, elite } = REQUESTS[q.k];
  Object.assign(q, { status: 'running', t, n: t, hits: game.p.hits });
  if (elite) q.foe = spawnElite();
}

/* Is the request over? true: managed, false: failed, null: still running */
function outcome(dt: number) {
  const q = game.request!,
    { strict } = REQUESTS[q.k];
  q.t -= dt;
  if (strict && game.p.hits > q.hits) return false;
  if (q.foe?.dead) return true;
  if (q.t > 0) return null;
  return !q.foe;
}

/* Everything but the pick, which needs the screen for levelling up */
function payOut(k: RequestId) {
  const { p } = game,
    { reward } = REQUESTS[k];
  if (reward === 'pay') {
    game.tips += REWARD.pay;
    txt(p.x, p.y - 44, '+' + euro(requestPay()), '#ffd94a', 22);
    sfx('coin');
  } else if (reward === 'lunch') {
    txt(p.x, p.y - 44, '+' + Math.round(p.mh - p.hp), '#a8f0a0', 22);
    p.hp = p.mh;
    sfx('munch');
  } else if (reward === 'shuffles') {
    game.rolls += REWARD.rolls;
    game.vetoes += REWARD.vetoes;
    sfx('cards');
  }
}

/* Returns what has to be shown now: the call of the boss or the pick as a reward */
export function updateRequests(dt: number): 'call' | 'note' | null {
  const q = game.request;
  if (!q) {
    const next = game.calls[0];
    if (!next || game.T < next.t) return null;
    if (game.T > next.last || game.won) game.calls.shift();
    else if (!game.boss) {
      game.calls.shift();
      game.request = { k: next.k, status: 'ringing', t: RINGING, n: RINGING, hits: 0 };
      sfx('ring');
    }
    return null;
  }
  if (q.status === 'ringing') {
    if ((q.t -= dt) > 0) return null;
    q.status = 'asking';
    return 'call';
  }
  const done = outcome(dt);
  if (done === null) return null;
  game.request = null;
  const { name } = texts.requests.list[q.k];
  say(done ? texts.requests.done(name) : texts.requests.failed(name));
  if (!done) return null;
  payOut(q.k);
  return REQUESTS[q.k].reward === 'note' ? 'note' : null;
}
