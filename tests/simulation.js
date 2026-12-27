/* Measures the difficulty: the bot plays many workdays, spread over several processes.
   node tests/simulation.js [--rounds 40] [--bot smart|random] [--place office|server|canteen|mailroom|archive|executive|carpark]
                            [--day 0|1|2] [--stress 0-8] [--character hero|intern|...] [--weapons all|start]
                            [--upgrades none|all|random|cushion:5,veto:2] [--goal weapons|gear|...]
                            [--variant heavyduty|plier|...] [--tier 0-3] [--mode day|marathon]
<<<<<<< HEAD
                            [--leave pen,bell,mop] [--boss turns|first|second]
=======
                            [--boss turns|first|second|appraisal|...]
>>>>>>> origin/main
                            [--file src/main.js] [--processes 2] [--output text|json]
   --boss first or second always brings the same ones of the bosses that take turns, see alternates in src/data/days.js.
   With --boss appraisal only this one comes instead of its counterpart.
   --mode marathon plays the boss marathon and shows how many bosses the bot defeats.
   With --weapons start nothing is unlocked yet, as in the first run.
   --upgrades sets what has been bought in the office shop, with --goal a performance target applies.
   --variant rebuilds the starting weapon of the character in the workshop, see VARIANTS in src/data/weapons.js.
   --tier strengthens the starting weapon of the character, see TIERS in src/data/materials.js.
   --leave leaves weapons at home, see PACKING in src/data/weapons.js.
   --processes is how many runs are played at the same time, by default half as many as there are processor cores.
   --output json only prints floor, runs and wins, for the nightly report in tests/difficulty.js.
   With --upgrades random every upgrade is maxed in about every second run. The end of the output shows
   how much more often the bot won with it. This way every run measures all upgrades at once.
   All characters and upgrades are in src/data/career.js, all targets in src/data/goals.js. */
import { execFile } from 'node:child_process';
import os from 'node:os';
import path from 'node:path';
import load from './environment.js';
import { ACHIEVEMENTS, CHARACTERS, UPGRADES } from '../src/data/career.js';
import { PLACES, STRESS } from '../src/data/days.js';
import { TIERS } from '../src/data/materials.js';
import { PACKING, VARIANTS, WEAP } from '../src/data/weapons.js';
import { GOALS, STAKES } from '../src/data/goals.js';

const DEFAULTS = {
  rounds: '40',
  bot: 'smart',
  place: 'office',
  day: '0',
  stress: '0',
  character: 'hero',
  weapons: 'all',
  upgrades: 'none',
  goal: 'none',
  variant: 'none',
  tier: '0',
  leave: 'none',
  boss: 'turns',
  mode: 'day',
  file: path.join(import.meta.dirname, '..', 'src', 'main.js'),
  processes: String(Math.min(4, Math.max(1, os.cpus().length >> 1))),
  output: 'text',
};
/* everyone who comes in turn with another boss */
const SECOND = Object.values(PLACES).flatMap((o) => Object.values(o.alternates || {}));
const ALLOWED = {
  bot: ['smart', 'random'],
  place: Object.keys(PLACES),
  day: ['0', '1', '2'],
  stress: ['0', ...STRESS.map((_, i) => String(i + 1))],
  character: Object.keys(CHARACTERS),
  weapons: ['all', 'start'],
  goal: ['none', ...Object.keys(GOALS)],
  tier: ['0', ...TIERS.map((_, i) => String(i + 1))],
  boss: ['turns', 'first', 'second', ...SECOND],
  mode: ['day', 'marathon'],
  output: ['text', 'json'],
};

/* Turns "cushion:5,veto:3" into the levels for the save */
function parseUpgrades(s) {
  if (s === 'none') return {};
  if (s === 'random')
    return Object.fromEntries(
      Object.entries(UPGRADES).map(([k, { p }]) => [k, Math.random() < 0.5 ? p.length : 0]),
    );
  if (s === 'all')
    return Object.fromEntries(Object.entries(UPGRADES).map(([k, { p }]) => [k, p.length]));
  return Object.fromEntries(
    s.split(',').map((part) => {
      const [k, level] = part.split(':');
      if (!Object.hasOwn(UPGRADES, k) || !(+level >= 0 && +level <= UPGRADES[k].p.length))
        throw new Error('Unknown upgrade or wrong level: ' + part);
      return [k, +level];
    }),
  );
}

const parseLeave = (s) => (s === 'none' ? [] : s.split(','));

function parseOptions(args) {
  const o = { ...DEFAULTS };
  for (let i = 0; i < args.length; i += 2) {
    const k = args[i].replace(/^--/, ''),
      v = args[i + 1];
    if (!(k in DEFAULTS) || v === undefined) throw new Error('Unknown or empty option: ' + args[i]);
    if (ALLOWED[k] && !ALLOWED[k].includes(v))
      throw new Error(`--${k} must be one of these values: ${ALLOWED[k].join(', ')}`);
    o[k] = v;
  }
  for (const k of ['rounds', 'processes'])
    if (!/^[1-9]\d*$/.test(o[k])) throw new Error(`--${k} must be a whole number of at least 1`);
  parseUpgrades(o.upgrades);
  const leave = parseLeave(o.leave);
  if (leave.length > PACKING.max || leave.some((k) => !Object.hasOwn(WEAP, k)))
    throw new Error('--leave needs up to ' + PACKING.max + ' known weapons');
  if (o.variant !== 'none' && !VARIANTS[CHARACTERS[o.character].w]?.[o.variant])
    throw new Error(`${o.character} has no variant ${o.variant}`);
  return o;
}

async function runPart(o) {
  const test = await load(o.file);
  await import('./bot.js');
  const results = [];
  for (let i = 0; i < +o.rounds; i++) {
    /* Every run starts the same: the same purchases, all weapons unlocked or only the first ones. */
    Object.assign(test.S, {
      character: o.character,
      day: +o.day,
      stress: +o.stress,
      maxStress: { [o.place]: +o.stress },
      place: o.place,
      upgrades: parseUpgrades(o.upgrades),
      money: STAKES[0],
      variants: {
        owned: [],
        chosen: o.variant === 'none' ? {} : { [CHARACTERS[o.character].w]: o.variant },
      },
      goal: o.goal === 'none' ? null : { k: o.goal, stake: STAKES[0] },
      achievements:
        o.weapons === 'all' ? Object.keys(ACHIEVEMENTS).filter((k) => ACHIEVEMENTS[k].w) : [],
    });
<<<<<<< HEAD
    if (o.boss !== 'turns') test.S.alternate = { [o.place]: o.boss === 'second' };
    test.S.leftAtHome = parseLeave(o.leave);
=======
    if (o.boss !== 'turns')
      test.S.alternate = Object.fromEntries(
        SECOND.map((k) => [k, o.boss === 'second' || o.boss === k]),
      );
>>>>>>> origin/main
    test.S.materials = {};
    test.S.tiers = { [CHARACTERS[o.character].w]: +o.tier };
    const { won, seconds, goal, beaten } =
      o.mode === 'marathon' ? playDay(o.bot === 'smart', 1800, true) : playDay(o.bot === 'smart');
    results.push({
      won,
      seconds,
      goal,
      beaten,
      upgrades: { ...test.S.upgrades },
      material: Object.values(test.S.materials).reduce((sum, n) => sum + n, 0),
    });
  }
  process.stdout.write(JSON.stringify(results));
}

async function distribute(o) {
  const n = +o.rounds,
    processes = Math.min(n, +o.processes);
  const parts = Array.from(
    { length: processes },
    (_, i) => Math.floor(n / processes) + (i < n % processes ? 1 : 0),
  );
  const args = Object.entries(o)
    .filter(([k]) => k !== 'rounds')
    .flatMap(([k, v]) => ['--' + k, v]);
  const all = (
    await Promise.all(
      parts.map(
        (r) =>
          new Promise((ok, reject) =>
            execFile(
              process.execPath,
              [import.meta.filename, ...args, '--rounds', String(r)],
              { env: { ...process.env, SIMULATION_PART: '1' } },
              (e, out) => (e ? reject(e) : ok(JSON.parse(out))),
            ),
          ),
      ),
    )
  ).flat();
  const times = all.map((e) => e.seconds).sort((a, b) => a - b),
    wins = all.filter((e) => e.won).length;
  if (o.output === 'json') {
    console.log(JSON.stringify({ place: o.place, rounds: n, wins }));
    return;
  }
  console.log(
    `Bot ${o.bot}, character ${o.character}, place ${o.place}, day ${o.day}, stress ${o.stress}, weapons ${o.weapons}, upgrades ${o.upgrades}, variant ${o.variant}, tier ${o.tier}, left at home ${o.leave}, boss ${o.boss}`,
  );
  console.log(
    `${wins} of ${n} runs won (${Math.round((wins / n) * 100)}%), median length of a run ${times[n >> 1]} s`,
  );
  if (o.mode === 'day')
    console.log(
      `Material per run: ${(all.reduce((sum, e) => sum + e.material, 0) / n).toFixed(1)}`,
    );
  if (o.mode === 'marathon') {
    const beaten = all.map((e) => e.beaten),
      most = Math.max(...beaten);
    console.log(
      'Runs per number of bosses defeated: ' +
        Array.from(
          { length: most + 1 },
          (_, i) => `${i}: ${beaten.filter((b) => b === i).length}`,
        ).join(', '),
    );
    const wonTimes = all.filter((e) => e.won).map((e) => e.seconds);
    if (wins) console.log(`Median length of a win ${wonTimes.sort((a, b) => a - b)[wins >> 1]} s`);
  }
  if (o.upgrades === 'random') {
    console.log(
      'Difference in percentage points with and without the upgrade, followed by the standard error:',
    );
    for (const k in UPGRADES) {
      const [on, off] = [true, false].map((bought) => {
        const rounds = all.filter((e) => e.upgrades[k] > 0 === bought);
        return { n: rounds.length, rate: rounds.filter((e) => e.won).length / rounds.length };
      });
      const error = Math.sqrt(
        [on, off].reduce((sum, { n, rate }) => sum + (rate * (1 - rate)) / n, 0),
      );
      console.log(
        `${k.padEnd(12)}${((on.rate - off.rate) * 100).toFixed(1).padStart(6)} ± ${(error * 100).toFixed(1)}`,
      );
    }
  }
  if (o.goal !== 'none') {
    const reached = all.filter((e) => e.goal === 'done').length;
    console.log(`Target ${o.goal} hit in ${reached} runs (${Math.round((reached / n) * 100)}%)`);
  }
}

try {
  const o = parseOptions(process.argv.slice(2));
  await (process.env.SIMULATION_PART ? runPart(o) : distribute(o));
} catch (e) {
  console.error(e.message);
  process.exitCode = 1;
}
