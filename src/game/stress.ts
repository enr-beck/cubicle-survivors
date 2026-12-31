/* Stress levels: which ones are unlocked, which one counts, and their drawbacks as text. */
import { max, min, clock } from '../util.ts';
import { MARATHON, PLACES, STRESS } from '../data/days.ts';
import { S } from '../save.ts';
import { game, stressFactor } from '../state.ts';
import { texts } from '../i18n.ts';
import type { PlaceId, StressLevel } from '../types.ts';

/* Highest unlocked level on a floor. The first win there, which brings its achievement, unlocks level 1. */
export const maxStress = (place: PlaceId) =>
  max(S.maxStress[place] || 0, S.achievements.includes(PLACES[place].achievement) ? 1 : 0);

/* The chosen level, as far as it is unlocked on the chosen floor */
export const currentStress = () => min(S.stress, maxStress(S.place));

/* The marathon has levels of its own. The first win there unlocks level 1 as well. */
export const maxMarathonStress = () =>
  max(S.marathon.unlocked, S.achievements.includes('marathon') ? 1 : 0);
export const marathonStress = () => min(S.marathon.stress, maxMarathonStress());

/* A win at the highest unlocked level unlocks the next one. The daily shift only counts as a first win. */
export function raiseStress() {
  if (game.marathon) {
    if (game.stress && game.stress === maxMarathonStress())
      S.marathon.unlocked = min(STRESS.length, game.stress + 1);
    return;
  }
  if (!game.dailyRun && game.stress && game.stress === maxStress(game.place))
    S.maxStress[game.place] = min(STRESS.length, game.stress + 1);
}

/* The numbers in the text of a special level, calculated from STRESS */
const VALUES = {
  elite: (n: number) => n,
  rush: (n: number) => 1 / n,
  ring: (n: number) => n * 100,
  extra: (hours: Record<string, unknown>) =>
    Object.keys(hours)
      .map((m) => clock(+m * 60))
      .join(', '),
};
const percent = (field: 'dm' | 'hp', level: number) =>
  Math.round((stressFactor(field, level) - 1) * 100);
/* What all levels up to this one raise together */
const risen = (level: number) => texts.stress.rise(percent('dm', level), percent('hp', level));
/* What a level brings on top, empty for ordinary ones */
function special(level: number) {
  const { k, ...values } = STRESS[level - 1]!,
    { text } = texts.stress.levels[k] as {
      name: string;
      text?: (...values: (string | number)[]) => string;
    };
  return text
    ? text(
        ...Object.entries(values).map(([field, n]) =>
          VALUES[field as keyof typeof VALUES](n as never),
        ),
      )
    : '';
}
const sentences = (...parts: string[]) => parts.filter(Boolean).join(' ');
export const drawback = (level: number) => sentences(risen(level), special(level));

/* All drawbacks up to this level. In the marathon only some of the special ones apply. */
function drawbacks(level: number, marathon: boolean) {
  const applies = ({ k, ...values }: StressLevel) =>
    !marathon ||
    (Object.keys(values) as (keyof StressLevel)[]).some((v) => MARATHON.special.includes(v));
  return sentences(
    risen(level),
    ...STRESS.slice(0, level).map((o, i) => (applies(o) ? special(i + 1) : '')),
  );
}
export const marathonDrawbacks = (level: number) => drawbacks(level, true);

/* All drawbacks of the current run for the pause screen, empty without stress */
export const stressStatus = () =>
  game.stress ? texts.stress.status(game.stress, drawbacks(game.stress, !!game.marathon)) : '';
