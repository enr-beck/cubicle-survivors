/* The boss is on the phone: what they want, what it brings, and two buttons. Rules are in src/game/requests.ts. */
import { $, max } from '../util.ts';
import { texts } from '../i18n.ts';
import { sfx } from '../sound.ts';
import { game } from '../state.ts';
import { requestReward, requestTask } from '../game/request-texts.ts';
import { answerRequest } from '../game/requests.ts';
import { rolledJustNow } from '../game/roll.ts';
import { bossPortrait } from '../graphics/sprites.ts';
import { show } from './screens.ts';

export function openCall() {
  const { k } = game.request!,
    { name, quote } = texts.requests.list[k];
  $<HTMLImageElement>('callPicture').src = bossPortrait('manager');
  $('callName').textContent = name;
  $('callQuote').textContent = quote;
  $('callTask').textContent = requestTask(k);
  $('callReward').textContent = requestReward(k);
  sfx('clunk');
  show('call');
  /* like the cards when levelling up: whoever is still walking or rolling must not answer by accident */
  game.lockT = performance.now() + (rolledJustNow() ? 900 : 350);
  $('accept').focus({ preventScroll: true });
}

export function reply(yes: boolean) {
  if (game.state !== 'call' || performance.now() < game.lockT) return;
  game.p.inv = max(game.p.inv, 0.5);
  /* first back to the game, messages only show there */
  show('play');
  answerRequest(yes);
}
$('accept').onclick = () => reply(true);
$('refuse').onclick = () => reply(false);
