/* Stress levels: which ones are unlocked, which one counts, and their drawbacks as text. */
import { max, min, clock } from '../util.js';
import { PLACES, STRESS } from '../data/days.js';
import { S } from '../save.js';
import { game, onFloor } from '../state.js';
import { texts } from '../i18n.js';

/* Highest unlocked level on a floor. The first win there, which brings its achievement, unlocks level 1. */
export const maxStress = (place) =>
  max(S.maxStress[place] || 0, S.achievements.includes(PLACES[place].achievement) ? 1 : 0);

/* The chosen level, as far as it is unlocked on the chosen floor */
export const currentStress = () => min(S.stress, maxStress(S.place));

/* A win at the highest unlocked level unlocks the next one. The daily shift only counts as a first win. */
export function raiseStress() {
  if (!game.dailyRun && game.stress && game.stress === maxStress(game.place))
    S.maxStress[game.place] = min(STRESS.length, game.stress + 1);
}

/* The numbers each drawback shows, calculated from STRESS */
const VALUES = {
  heal: (n) => Math.round((1 - n) * 100),
  dm: (n) => Math.round((n - 1) * 100),
  hp: (n) => Math.round((n - 1) * 100),
  roll: (n) => Math.round((n - 1) * 100),
  elite: (n) => n,
  rush: (n) => 1 / n,
  ring: (n) => n * 100,
  extra: (hours) =>
    Object.keys(hours)
      .map((m) => clock(m * 60))
      .join(', '),
};
export function drawback(level, place = S.place) {
  const { k, ...values } = STRESS[level - 1],
    numbers = Object.entries(values).map(([field, n]) => VALUES[field](onFloor(n, place)));
  return texts.stress.levels[k].text(...numbers);
}

/* All drawbacks of the current run for the pause screen, empty without stress */
export const stressStatus = () =>
  game.stress
    ? texts.stress.status(
        game.stress,
        STRESS.slice(0, game.stress).map((_, i) => drawback(i + 1, game.place)),
      )
    : '';
