/* Measures the difficulty: the bot plays many workdays, spread over several processes.
   node tests/simulation.ts [--rounds 40] [--bot smart|random] [--place office|server|canteen|mailroom|archive|executive|carpark]
                            [--day 0-4] [--stress 0-10] [--character hero|intern|...] [--weapons all|start]
                            [--upgrades none|all|random|cushion:5,veto:2] [--goal weapons|gear|...]
                            [--variant heavyduty|plier|...] [--tier 0-3] [--mode day|marathon|week]
                            [--leave pen,bell,mop] [--requests mixed|accept|decline|rush|...]
                            [--ability on|off] [--seminar 0-3]
                            [--boss turns|first|second|appraisal|...]
                            [--file src/main.ts] [--processes 2] [--output text|json]
   --boss first or second always brings the same ones of the bosses that take turns, see alternates in src/data/days.ts.
   With --boss appraisal only this one comes instead of its counterpart.
   --mode marathon plays the boss marathon, also with --stress, and shows how many bosses the bot defeats, --mode week the work week with its
   days. It starts on --place, all other floors are unlocked.
   With --weapons start nothing is unlocked yet, as in the first run.
   --upgrades sets what has been bought in the office shop, with --goal a performance target applies.
   --variant rebuilds the starting weapon of the character in the workshop, see VARIANTS in src/data/weapons.ts.
   --tier strengthens the starting weapon of the character, see TIERS in src/data/materials.ts.
   --leave leaves weapons at home, see PACKING in src/data/weapons.ts.
   --requests is what the bot says when the boss calls. With the name of a request, the boss calls about nothing else
   and the bot accepts. Its share of requests managed is at the end of the output.
   With --ability off the bot leaves the special ability of the character alone. The targets of the floors apply with it.
   --seminar improves the special ability of the character, see src/data/seminars.ts.
   --processes is how many runs are played at the same time, by default half as many as there are processor cores.
   --output json only prints floor, stress, runs and wins, for the nightly report in tests/difficulty.ts.
   With --upgrades random every upgrade is maxed in about every second run. The end of the output shows
   how much more often the bot won with it. This way every run measures all upgrades at once.
   All characters and upgrades are in src/data/career.ts, all targets in src/data/goals.ts. */
import { execFile } from 'node:child_process';
import os from 'node:os';
import path from 'node:path';
import type { Played, Requests } from './bot.ts';
import load from './environment.ts';
import { ACHIEVEMENTS, CHARACTERS, UPGRADES } from '../src/data/career.ts';
import { DAY_TYPES, PLACES, STRESS } from '../src/data/days.ts';
import { REQUESTS } from '../src/data/requests.ts';
import { TIERS } from '../src/data/materials.ts';
import { PACKING, VARIANTS, WEAP } from '../src/data/weapons.ts';
import { SEMINARS } from '../src/data/seminars.ts';
import { GOALS, STAKES } from '../src/data/goals.ts';
import type { CharacterId, GoalId, UpgradeId, WeaponId } from '../src/types.ts';

type Options = typeof DEFAULTS;
/* What the process of a part reports for every run */
interface Result {
  won: boolean;
  seconds: number;
  goal?: string | null;
  beaten?: number;
  upgrades: Partial<Record<UpgradeId, number>>;
  material: number;
  requested: Played['requested'];
}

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
  requests: 'mixed',
  ability: 'on',
  seminar: '0',
  boss: 'turns',
  mode: 'day',
  file: path.join(import.meta.dirname, '..', 'src', 'main.ts'),
  processes: String(Math.min(4, Math.max(1, os.cpus().length >> 1))),
  output: 'text',
};
/* everyone who comes in turn with another boss */
const SECOND = Object.values(PLACES).flatMap((o) => Object.values(o.alternates || {}));
const ALLOWED: Partial<Record<keyof Options, string[]>> = {
  bot: ['smart', 'random'],
  place: Object.keys(PLACES),
  day: Object.keys(DAY_TYPES),
  stress: ['0', ...STRESS.map((_, i) => String(i + 1))],
  character: Object.keys(CHARACTERS),
  weapons: ['all', 'start'],
  goal: ['none', ...Object.keys(GOALS)],
  tier: ['0', ...TIERS.map((_, i) => String(i + 1))],
  boss: ['turns', 'first', 'second', ...SECOND],
  mode: ['day', 'marathon', 'week'],
  output: ['text', 'json'],
  ability: ['off', 'on'],
  seminar: ['0', ...SEMINARS.p.map((_, i) => String(i + 1))],
  requests: ['mixed', 'accept', 'decline', ...Object.keys(REQUESTS)],
};

/* Turns "cushion:5,veto:3" into the levels for the save */
function parseUpgrades(s: string): Partial<Record<UpgradeId, number>> {
  if (s === 'none') return {};
  if (s === 'random')
    return Object.fromEntries(
      Object.entries(UPGRADES).map(([k, { p }]) => [k, Math.random() < 0.5 ? p.length : 0]),
    );
  if (s === 'all')
    return Object.fromEntries(Object.entries(UPGRADES).map(([k, { p }]) => [k, p.length]));
  return Object.fromEntries(
    s.split(',').map((part) => {
      const [k, level] = part.split(':') as [string, string?];
      if (!Object.hasOwn(UPGRADES, k) || !(+level! >= 0 && +level! <= UPGRADES[k].p.length))
        throw new Error('Unknown upgrade or wrong level: ' + part);
      return [k, +level!];
    }),
  );
}

const parseLeave = (s: string) => (s === 'none' ? [] : (s.split(',') as WeaponId[]));

function parseOptions(args: string[]) {
  const o = { ...DEFAULTS };
  for (let i = 0; i < args.length; i += 2) {
    const k = args[i]!.replace(/^--/, '') as keyof Options,
      v = args[i + 1];
    if (!(k in DEFAULTS) || v === undefined) throw new Error('Unknown or empty option: ' + args[i]);
    if (ALLOWED[k] && !ALLOWED[k].includes(v))
      throw new Error(`--${k} must be one of these values: ${ALLOWED[k].join(', ')}`);
    o[k] = v;
  }
  for (const k of ['rounds', 'processes'] as const)
    if (!/^[1-9]\d*$/.test(o[k])) throw new Error(`--${k} must be a whole number of at least 1`);
  parseUpgrades(o.upgrades);
  const leave = parseLeave(o.leave);
  if (leave.length > PACKING.max || leave.some((k) => !Object.hasOwn(WEAP, k)))
    throw new Error('--leave needs up to ' + PACKING.max + ' known weapons');
  if (
    o.variant !== 'none' &&
    !(VARIANTS as Partial<Record<WeaponId, object>>)[CHARACTERS[o.character as CharacterId].w]?.[
      o.variant as never
    ]
  )
    throw new Error(`${o.character} has no variant ${o.variant}`);
  return o;
}

async function runPart(o: Options) {
  const test = await load(o.file);
  await import('./bot.ts');
  const results: Result[] = [];
  for (let i = 0; i < +o.rounds; i++) {
    /* Every run starts the same: the same purchases, all weapons unlocked or only the first ones. */
    Object.assign(test.S, {
      character: o.character,
      day: +o.day,
      stress: +o.stress,
      maxStress: { [o.place]: +o.stress },
      place: o.place,
      upgrades: parseUpgrades(o.upgrades),
      money: STAKES[0]!,
      variants: {
        owned: [],
        chosen:
          o.variant === 'none' ? {} : { [CHARACTERS[o.character as CharacterId].w]: o.variant },
      },
      goal: o.goal === 'none' ? null : { k: o.goal as GoalId, stake: STAKES[0]! },
      achievements: [
        ...(o.weapons === 'all' ? Object.keys(ACHIEVEMENTS).filter((k) => ACHIEVEMENTS[k].w) : []),
        ...(o.mode === 'week' ? Object.values(PLACES).flatMap((k) => k.requires ?? []) : []),
      ],
    });
    if (o.boss !== 'turns')
      test.S.alternate = Object.fromEntries(
        SECOND.map((k) => [k, o.boss === 'second' || o.boss === k]),
      );
    test.S.marathon = { stress: +o.stress, unlocked: +o.stress, best: {} };
    test.S.leftAtHome = parseLeave(o.leave);
    test.S.materials = {};
    test.S.tiers = { [CHARACTERS[o.character as CharacterId].w]: +o.tier };
    test.S.seminars = { [o.character]: +o.seminar };
    const { won, seconds, goal, beaten, requested } =
      o.mode === 'marathon'
        ? playDay(o.bot === 'smart', 1800, 'marathon', null, 'mixed', o.ability === 'on')
        : playDay(
            o.bot === 'smart',
            o.mode === 'week' ? 1800 : undefined,
            o.mode === 'week' ? 'week' : undefined,
            null,
            o.requests as Requests,
            o.ability === 'on',
          );
    results.push({
      won,
      seconds,
      goal,
      beaten,
      requested,
      upgrades: { ...test.S.upgrades },
      material: Object.values(test.S.materials).reduce((sum, n) => sum + n, 0),
    });
  }
  process.stdout.write(JSON.stringify(results));
}

async function distribute(o: Options) {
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
          new Promise<Result[]>((ok, reject) =>
            execFile(
              process.execPath,
              [import.meta.filename, ...args, '--rounds', String(r)],
              { env: { ...process.env, SIMULATION_PART: '1' } },
              (e, out) => (e ? reject(e) : ok(JSON.parse(out) as Result[])),
            ),
          ),
      ),
    )
  ).flat();
  const times = all.map((e) => e.seconds).sort((a, b) => a - b),
    wins = all.filter((e) => e.won).length;
  if (o.output === 'json') {
    console.log(JSON.stringify({ place: o.place, stress: +o.stress, rounds: n, wins }));
    return;
  }
  console.log(
    `Bot ${o.bot}, character ${o.character}, place ${o.place}, day ${o.day}, stress ${o.stress}, weapons ${o.weapons}, upgrades ${o.upgrades}, variant ${o.variant}, tier ${o.tier}, seminar ${o.seminar}, left at home ${o.leave}, boss ${o.boss}, requests ${o.requests}`,
  );
  console.log(
    `${wins} of ${n} runs won (${Math.round((wins / n) * 100)}%), median length of a run ${times[n >> 1]} s`,
  );
  if (o.mode !== 'marathon')
    console.log(
      `Material per run: ${(all.reduce((sum, e) => sum + e.material, 0) / n).toFixed(1)}`,
    );
  const requested = all.flatMap((e) => e.requested);
  if (requested.length)
    console.log(
      'Requests managed: ' +
        Object.keys(REQUESTS)
          .map((k) => {
            const list = requested.filter((q) => q.k === k);
            return list.length && `${k} ${list.filter((q) => q.done).length} of ${list.length}`;
          })
          .filter(Boolean)
          .join(', '),
    );
  if (o.mode !== 'day') {
    const beaten = all.map((e) => e.beaten!),
      most = Math.max(...beaten);
    console.log(
      `Runs per number of ${o.mode === 'week' ? 'days survived' : 'bosses defeated'}: ` +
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
    for (const k of Object.keys(UPGRADES)) {
      const [on, off] = [true, false].map((bought) => {
        const rounds = all.filter((e) => (e.upgrades[k] || 0) > 0 === bought);
        return { n: rounds.length, rate: rounds.filter((e) => e.won).length / rounds.length };
      });
      const error = Math.sqrt(
        [on!, off!].reduce((sum, { n, rate }) => sum + (rate * (1 - rate)) / n, 0),
      );
      console.log(
        `${k.padEnd(12)}${((on!.rate - off!.rate) * 100).toFixed(1).padStart(6)} ± ${(error * 100).toFixed(1)}`,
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
  console.error((e as Error).message);
  process.exitCode = 1;
}
