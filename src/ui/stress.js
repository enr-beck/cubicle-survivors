/* Bar on the start screen that shows the stress level and changes it with minus and plus. */
import { $ } from '../util.js';
import { texts } from '../i18n.js';
import { S, save } from '../save.js';
import { PLACES, STRESS, STRESS_PAY } from '../data/days.js';
import { currentStress, maxStress } from '../game/stress.js';

/* The bar stays away until the first win, before that there is nothing to choose anywhere */
export function showStress() {
  const t = texts.stress,
    level = currentStress(),
    highest = maxStress(S.place);
  $('stressBar').hidden = !Object.keys(PLACES).some(maxStress);
  $('stressBar').classList.toggle('on', level > 0);
  $('stressLevel').textContent = t.level(level);
  $('stressEffect').textContent = level
    ? t.levels[STRESS[level - 1].k].name +
      ', ' +
      texts.office.morePay(Math.round(level * STRESS_PAY * 100))
    : highest
      ? t.noneText
      : t.locked(1);
  /* One box per level: filled up to the chosen one, faint where it is still locked */
  $('stressPips').innerHTML = STRESS.map(
    (_, i) => `<i class="${i < level ? 'on' : i < highest ? '' : 'locked'}"></i>`,
  ).join('');
  $('stressLess').disabled = !level;
  $('stressMore').disabled = level >= highest;
}

function change(by, button, other) {
  S.stress = currentStress() + by;
  save();
  showStress();
  /* At either end the button goes dead, the keyboard then continues with the other one */
  if (button.disabled) other.focus({ preventScroll: true });
}
$('stressLess').onclick = () => change(-1, $('stressLess'), $('stressMore'));
$('stressMore').onclick = () => change(1, $('stressMore'), $('stressLess'));
