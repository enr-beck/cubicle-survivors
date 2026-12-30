/* Switching between the screens. */
import { $ } from '../util.ts';
import { texts, euro } from '../i18n.ts';
import { S } from '../save.ts';
import { game, outsideRun } from '../state.ts';
import { dayChoice, showTiles } from './tiles.ts';
import { hideTip, showEquipment } from './equipment.ts';
import { requestStatus } from '../game/request-texts.ts';
import { stressStatus } from '../game/stress.ts';
import { agreement, goalStatus, stakeHint } from '../game/goals.ts';
import type { Screen } from '../types.ts';

/* Notice about a new version. Reloading aborts the run, so it only appears afterwards. */
export function showUpdate() {
  $('update').hidden = !(game.outdated && (outsideRun() || game.state === 'end'));
}

export function show(s: Screen) {
  game.state = s;
  for (const k of [
    'title',
    'changelog',
    'controls',
    'settings',
    'transfer',
    'shop',
    'packing',
    'daily',
    'marathon',
    'week',
    'evening',
    'level',
    'call',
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
    $('pauseGoal').textContent = [requestStatus(), stressStatus(), goalStatus(), stakeHint()]
      .join(' ')
      .trim();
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
  for (const b of document.querySelectorAll<HTMLElement>('.toshop:not(.tile)'))
    b.textContent = texts.title.office(euro(S.money));
  showTiles();
}
