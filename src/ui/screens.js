/* Switching between the screens. */
import { $ } from '../util.js';
import { texts, euro } from '../i18n.js';
import { S } from '../save.js';
import { game, outsideRun } from '../state.js';
import { dayChoice, showTiles } from './tiles.js';
import { hideTip, showEquipment } from './equipment.js';
import { stressStatus } from '../game/stress.js';
import { agreement, goalStatus, stakeHint } from '../game/goals.js';

/* Notice about a new version. Reloading aborts the run, so it only appears afterwards. */
export function showUpdate() {
  $('update').hidden = !(game.outdated && (outsideRun() || game.state === 'end'));
}

export function show(s) {
  game.state = s;
  for (const k of [
    'title',
    'changelog',
    'controls',
    'settings',
    'shop',
    'packing',
    'daily',
    'marathon',
    'level',
    'pause',
    'credits',
    'end',
    'ranking',
    'legal',
  ])
    $(k).hidden = k !== s;
  $('hud').hidden = outsideRun() || s === 'credits';
  showUpdate();
  if (s === 'title' || s === 'end') labels();
  if (s === 'level') $('levelGoal').textContent = goalStatus();
  if (s === 'pause')
    $('pauseGoal').textContent = [stressStatus(), goalStatus(), stakeHint()].join(' ').trim();
  hideTip();
  const choosing = s === 'level' || s === 'pause';
  if (choosing) showEquipment(s);
  /* The sidebar shows the same icons */
  $('slots').style.visibility = choosing || s === 'settings' ? 'hidden' : '';
  $('msg').style.visibility = s === 'play' ? '' : 'hidden';
  game.stick = null;
  if (s === 'play') game.hudT = 0;
}

/* Selected character, floor, workday and performance target in one line */
export const choiceText = () =>
  texts.characters[S.character].name +
  ', ' +
  (S.place === 'office' ? '' : texts.places[S.place].name + ', ') +
  dayChoice() +
  goalChoice();

function goalChoice() {
  const goal = agreement();
  return goal ? ', ' + texts.goal.choice(texts.goals[goal.k].name, euro(goal.stake)) : '';
}

export function labels() {
  for (const b of document.querySelectorAll('.toshop:not(.tile)'))
    b.textContent = texts.title.office(euro(S.money));
  showTiles();
}
