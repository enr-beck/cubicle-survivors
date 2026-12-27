/* Switching between the screens. */
import { $ } from '../util.js';
import { texts, euro } from '../i18n.js';
import { S } from '../save.js';
import { game, outsideRun } from '../state.js';
import { hideTip, showEquipment } from './equipment.js';
import { currentStress, stressStatus } from '../game/stress.js';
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
    'settings',
    'shop',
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

/* Stress belongs to the workday, it only shows when there is any */
const dayChoice = () =>
  texts.days[S.day].name + (currentStress() ? ', ' + texts.stress.level(currentStress()) : '');

function goalChoice() {
  const goal = agreement();
  return goal ? ', ' + texts.goal.choice(texts.goals[goal.k].name, euro(goal.stake)) : '';
}

export function labels() {
  for (const b of document.querySelectorAll('.toshop'))
    b.textContent = texts.title.office(euro(S.money));
  const goal = agreement(),
    choice = {
      people: [texts.daily.character, texts.characters[S.character].name],
      places: [texts.daily.place, texts.places[S.place].name],
      days: [texts.daily.day, dayChoice()],
      goals: [
        texts.ui.goalTitle,
        goal ? texts.goals[goal.k].name + ', ' + euro(goal.stake) : texts.goal.none,
      ],
    };
  for (const b of $('today').children) {
    const [label, value] = choice[b.dataset.list];
    b.innerHTML = `<span>${label}</span> <strong>${value}</strong>`;
  }
}
