/* Controls, reachable from the start screen. */
import { $ } from '../util.ts';
import { texts } from '../i18n.ts';
import { icon } from '../graphics/sprites.js';
import { rollingChair } from '../game/looks.ts';
import { show } from './screens.ts';

const keys = (list: string[]) => list.map((k) => `<kbd>${k}</kbd>`).join('');

$('toControls').onclick = () => {
  $('moveKeys').innerHTML = keys(texts.ui.moveKeys) + '<i></i>' + keys('←↑↓→'.split(''));
  $('dodgeKeys').innerHTML =
    keys([texts.ui.spaceKey]) +
    `<kbd class="pad">A</kbd><img src="${icon(rollingChair())}" alt="" />`;
  show('controls');
  $('controls').scrollTop = 0;
};
$('controlsBack').onclick = () => {
  show('title');
  $('toControls').focus({ preventScroll: true });
};
