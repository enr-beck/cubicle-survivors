/* What the player reads about a request of the boss, see src/game/requests.ts. Separate, because the pause menu needs it. */
import { ceil } from '../util.ts';
import { REQUESTS, REWARD } from '../data/requests.ts';
import { texts, euro } from '../i18n.ts';
import { game, payRate } from '../state.ts';
import type { RequestId } from '../types.ts';

export const requestTask = (k: RequestId) =>
  texts.requests.list[k].task(REQUESTS[k].t, Math.round(((REQUESTS[k].speed ?? 1) - 1) * 100));

/* What the reward is worth in this run */
export const requestPay = () => Math.round(REWARD.pay * payRate());

export const requestReward = (k: RequestId) =>
  ({
    note: texts.requests.note,
    lunch: texts.requests.lunch,
    pay: texts.requests.pay(euro(requestPay())),
    shuffles: texts.requests.shuffles(REWARD.rolls, REWARD.vetoes),
  })[REQUESTS[k].reward];

/* For the pause menu, empty if nothing is running */
export const requestStatus = () => {
  const q = game.request;
  return q?.status === 'running'
    ? texts.requests.status(texts.requests.list[q.k].name, ceil(q.t))
    : '';
};
