/* Compares measured win rates with the targets from targets.js, for the nightly run (.github/workflows/nightly.yml):
   node tests/simulation.js --place office --rounds 640 --output json > results/office.json
   node tests/difficulty.js results
   Only reports and never fails because of a win rate, because a deviation can be chance. */
import { appendFileSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { PLACES } from '../src/data/days.js';
import en from '../src/lang/en.js';
import { TARGETS } from './targets.js';

/* From this many standard errors on, a floor counts as too easy or too hard. With 21 measurements, chance alone
   is reported about every eighteenth night. */
const CLEAR = 3;

/* The verdict for one floor: win rate and standard error in percent, and what is wrong with it, if anything */
export function judge({ wins, rounds }, [from, to]) {
  const rate = (wins / rounds) * 100,
    /* expected at the target, so that 0 wins are not taken for certain */
    error = (target) => Math.sqrt((target * (100 - target)) / rounds);
  let verdict = 'fits';
  if (rate < from - CLEAR * error(from)) verdict = 'too hard';
  if (rate > to + CLEAR * error(to)) verdict = 'too easy';
  return { rate, error: error(rate), verdict };
}

const key = ({ place, stress }) => `${place}-${stress}`;

function report(folder) {
  const results = Object.fromEntries(
      readdirSync(folder, { recursive: true })
        .filter((file) => file.endsWith('.json'))
        .map((file) => JSON.parse(readFileSync(path.join(folder, file), 'utf8')))
        .map((result) => [key(result), result]),
    ),
    lines = ['## Difficulty', '', 'Smart bot, office clerk, all weapons.'];
  for (const { stress, about, places } of TARGETS) {
    lines.push(
      '',
      '### ' + about,
      '',
      '| Floor | Target | Won | Standard error | Verdict |',
      '|---|---|---|---|---|',
    );
    for (const place in PLACES) {
      const { name } = en.places[place],
        target = places[place],
        goal = [...new Set(target)].join(' to ') + '%',
        result = results[key({ place, stress })];
      if (!result) {
        lines.push(`| ${name} | ${goal} | not measured | | |`);
        continue;
      }
      const { rate, error, verdict } = judge(result, target),
        won = `${result.wins} of ${result.rounds} (${rate.toFixed(1)}%)`,
        shown = verdict === 'fits' ? verdict : `**${verdict}**`;
      lines.push(`| ${name} | ${goal} | ${won} | ±${error.toFixed(1)} | ${shown} |`);
      if (verdict !== 'fits' && process.env.GITHUB_ACTIONS)
        console.log(
          `::warning title=${name} is ${verdict} at stress ${stress}::The bot won ${won}, the target is ${goal}`,
        );
    }
  }
  console.log(lines.join('\n'));
  if (process.env.GITHUB_STEP_SUMMARY)
    appendFileSync(process.env.GITHUB_STEP_SUMMARY, lines.join('\n') + '\n');
}

if (process.argv[1] === import.meta.filename) report(process.argv[2]);
