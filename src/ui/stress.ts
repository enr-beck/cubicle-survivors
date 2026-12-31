/* Bars that show a stress level and change it with minus and plus: on the start screen and for the marathon. */
import { $ } from '../util.ts';
import { texts } from '../i18n.ts';
import { S, save } from '../save.ts';
import { PLACES, STRESS, STRESS_PAY } from '../data/days.ts';
import {
  currentStress,
  marathonDrawbacks,
  marathonStress,
  maxMarathonStress,
  maxStress,
} from '../game/stress.ts';

const pay = (level: number) => texts.office.morePay(Math.round(level * STRESS_PAY * 100));
/* One box per level: filled up to the chosen one, faint where it is still locked */
const pips = (level: number, highest: number) =>
  STRESS.map((_, i) => `<i class="${i < level ? 'on' : i < highest ? '' : 'locked'}"></i>`).join(
    '',
  );

/* The bar stays away until the first win, before that there is nothing to choose anywhere */
export function showStress() {
  const t = texts.stress,
    level = currentStress(),
    highest = maxStress(S.place);
  $('stressBar').hidden = !Object.keys(PLACES).some(maxStress);
  $('stressBar').classList.toggle('on', level > 0);
  $('stressLevel').textContent = t.level(level);
  $('stressEffect').textContent = level
    ? t.levels[STRESS[level - 1]!.k].name + ', ' + pay(level)
    : highest
      ? t.noneText
      : t.locked(1);
  $('stressPips').innerHTML = pips(level, highest);
  $<HTMLButtonElement>('stressLess').disabled = !level;
  $<HTMLButtonElement>('stressMore').disabled = level >= highest;
}

export function showMarathonStress() {
  const level = marathonStress(),
    highest = maxMarathonStress();
  $('marathonStress').classList.toggle('on', level > 0);
  $('marathonLevel').textContent = texts.stress.level(level);
  $('marathonPay').textContent = level
    ? pay(level)
    : highest
      ? texts.stress.noneText
      : texts.marathon.locked;
  $('marathonPips').innerHTML = pips(level, highest);
  $('marathonDrawbacks').hidden = !level;
  $('marathonDrawbacks').textContent = level ? marathonDrawbacks(level) : '';
  $<HTMLButtonElement>('marathonLess').disabled = !level;
  $<HTMLButtonElement>('marathonMore').disabled = level >= highest;
}

/* set: takes over the level that is this much higher or lower and shows it */
export function stepButtons(less: string, more: string, set: (by: number) => void) {
  const connect = (id: string, otherId: string, by: number) => {
    const button = $<HTMLButtonElement>(id);
    button.onclick = () => {
      set(by);
      save();
      /* At either end the button goes dead, the keyboard then continues with the other one */
      if (button.disabled) $(otherId).focus({ preventScroll: true });
    };
  };
  connect(less, more, -1);
  connect(more, less, 1);
}
stepButtons('stressLess', 'stressMore', (by) => {
  S.stress = currentStress() + by;
  showStress();
});
