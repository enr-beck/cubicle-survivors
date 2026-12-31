/* Lets the bot play everything once and looks for errors: every character on every floor at every stress level,
   and the boss marathon and the work week with every character. Workday, upgrades, variant, tier, target, language and play style are
   drawn at random. For the nightly run, see .github/workflows/nightly.yml.
   node tests/endurance.ts [--seed 2026-12-27] [--rounds 40] [--only carpark/hero/5] [--part 1/3]
   --seed decides everything that is random, by default it is today's date.
   --rounds plays only so many of the runs, spread over all of them.
   --only plays one run, or all that start like this. With the same seed it goes exactly as before.
   --part splits all runs between several machines, 1/3 is the first of three.
   Reported are crashes, invalid numbers and texts, and runs that do not end. */
/// <reference lib="es2024.collection" />
import { execFile } from 'node:child_process';
import { appendFileSync } from 'node:fs';
import os from 'node:os';
import load from './environment.ts';
import { ACHIEVEMENTS, CHARACTERS, UPGRADES } from '../src/data/career.ts';
import { DAY_TYPES, PLACES, STRESS } from '../src/data/days.ts';
import { GOALS, STAKES } from '../src/data/goals.ts';
import { TIERS } from '../src/data/materials.ts';
import { SEMINARS } from '../src/data/seminars.ts';
import { VARIANTS } from '../src/data/weapons.ts';
import type { Language } from '../src/i18n.ts';
import type { CharacterId, Mode, PlaceId, WeaponId } from '../src/types.ts';

type Options = ReturnType<typeof parseOptions>;
/* What the process of a run reports */
interface Result {
  name: string;
  won?: boolean;
  second?: number;
  error?: string;
  save?: object;
}

/* src/util.ts takes Math.random when it loads, so it has to come after this */
let random = Math.random;
Math.random = () => random();
const { seededRandom } = await import('../src/util.ts');

/* A run that is still going after this many seconds of play never ends */
const LONGEST = 1800;
/* A process that takes longer than this many seconds hangs, usually it is less than twenty */
const PATIENCE = 300;
/* The picture is drawn every so many steps, there are 30 per second of play */
const DRAW = 90;

const MODES: Mode[] = ['marathon', 'week'];
const ALL = [
  ...Object.keys(PLACES).flatMap((place) =>
    Object.keys(CHARACTERS).flatMap((character) =>
      Array.from({ length: STRESS.length + 1 }, (_, stress) => `${place}/${character}/${stress}`),
    ),
  ),
  ...MODES.flatMap((mode) => Object.keys(CHARACTERS).map((character) => `${mode}/${character}`)),
];

/* Path of the first number that is not finite, or null */
function invalid(value: unknown, path: string): string | null {
  if (typeof value === 'number') return Number.isFinite(value) ? null : `${path} is ${value}`;
  if (!value || typeof value !== 'object') return null;
  for (const k in value) {
    const found = invalid((value as Record<string, unknown>)[k], `${path}.${k}`);
    if (found) return found;
  }
  return null;
}

/* Position, health and the like, but nothing nested: enemies refer to each other */
const flat = (o: object) =>
  Object.fromEntries(Object.entries(o).filter(([, v]) => typeof v === 'number'));

function checkNumbers() {
  const { s, S } = globalThis.test;
  const found =
    invalid(flat(s), 'game') ||
    invalid({ ...flat(s.p), w: s.p.w, p: s.p.p, cd: s.p.cd }, 'player') ||
    invalid(s.dealt, 'damage') ||
    invalid(S, 'save') ||
    (['foes', 'gems', 'bad'] as const).reduce<string | null>(
      (first, k) =>
        first ||
        (s[k] as { role?: string }[]).reduce<string | null>(
          (f, o, i) => f || invalid(flat(o), `${k}[${i}] ${o.role || ''}`),
          null,
        ),
      null,
    );
  if (found) throw new Error('Invalid number: ' + found);
}

function checkTexts(...ids: string[]) {
  for (const id of ids) {
    const { textContent, innerHTML } = document.getElementById(id)!;
    if (/undefined|NaN|Infinity|\[object/.test(textContent + innerHTML))
      throw new Error(`Invalid text in #${id}: ${textContent} ${innerHTML}`);
  }
}

/* What applies in a run, drawn with the randomness of this run */
function draw(name: string, languages: Language[]) {
  const pick = <T>(list: readonly T[]) => list[Math.floor(Math.random() * list.length)]!,
    [place, character, stress = 0] = name.split('/') as [PlaceId | Mode, CharacterId, string?],
    mode = MODES.find((k) => k === place),
    weapon: WeaponId = CHARACTERS[character].w,
    shop = pick(['none', 'some', 'some', 'all'] as const);
  return {
    mode,
    language: pick(languages),
    smart: Math.random() < 0.75,
    save: {
      character,
      place: mode ? 'office' : (place as PlaceId),
      day: Math.floor(Math.random() * DAY_TYPES.length),
      stress: +stress,
      maxStress: mode ? {} : { [place]: +stress },
      marathon: {
        stress: Math.floor(Math.random() * (STRESS.length + 1)),
        unlocked: STRESS.length,
        best: {},
      },
      alternate: Object.fromEntries(
        Object.values(PLACES[place as PlaceId]?.alternates || {}).map((k) => [
          k,
          Math.random() < 0.5,
        ]),
      ),
      upgrades: Object.fromEntries(
        Object.entries(UPGRADES).map(([k, { p }]) => [
          k,
          { none: 0, some: Math.floor(Math.random() * (p.length + 1)), all: p.length }[shop],
        ]),
      ),
      money: STAKES.at(-1)!,
      variants: {
        owned: [],
        chosen: { [weapon]: pick(['', ...Object.keys(VARIANTS[weapon] || {})]) },
      },
      tiers: { [weapon]: Math.floor(Math.random() * (TIERS.length + 1)) },
      seminars: { [character]: Math.floor(Math.random() * (SEMINARS.p.length + 1)) },
      goal: pick([null, ...Object.keys(GOALS).map((k) => ({ k, stake: pick(STAKES) }))]),
      achievements: [
        ...(Math.random() < 0.75 ? Object.keys(ACHIEVEMENTS).filter((k) => ACHIEVEMENTS[k].w) : []),
        /* the week goes through all floors */
        ...(mode === 'week'
          ? Object.values(PLACES).flatMap((o) => (o.requires ? [o.requires] : []))
          : []),
      ],
    },
  };
}

/* Plays one run and prints the result. Every run has a process of its own, so that it can be repeated exactly,
   no matter which ones came before, and an error does not carry over into the next one. */
async function playRun({ seed, only: name }: Options) {
  random = seededRandom(`${seed} ${name}`);
  const test = await load();
  await import('./bot.ts');
  const { LANGUAGES, setLanguage } = await import('../src/i18n.ts');
  const { mode, language, smart, save } = draw(name, Object.keys(LANGUAGES));
  let second = 0;
  const report = (o: Omit<Result, 'name'>) => process.stdout.write(JSON.stringify({ name, ...o }));
  try {
    setLanguage(language);
    Object.assign(test.S, structuredClone(save));
    const result = playDay(
      smart,
      LONGEST,
      mode,
      (step) => {
        second = test.s.T;
        if (test.s.state === 'level') checkTexts('cards');
        if (test.s.state === 'evening')
          checkTexts('eveningTitle', 'eveningText', 'calendar', 'nextFloors');
        if (test.s.state === 'call') checkTexts('callName', 'callQuote', 'callTask', 'callReward');
        if (step % DRAW) return;
        checkNumbers();
        test.draw();
      },
      'mixed',
      true,
    );
    checkNumbers();
    checkTexts('eh', 'ep', 'es', 'bars');
    if (!result.ended) throw new Error(`The run does not end, stopped at ${result.seconds} s`);
    report({ won: result.won, second: result.seconds });
  } catch (e) {
    report({ second: Math.round(second), error: (e as Error).stack || String(e), save });
  }
}

const startRun = (name: string, seed: string) =>
  new Promise<Result>((ok) =>
    execFile(
      process.execPath,
      [import.meta.filename, '--seed', seed, '--only', name],
      {
        env: { ...process.env, ENDURANCE_PART: '1' },
        timeout: PATIENCE * 1000,
        killSignal: 'SIGKILL',
      },
      (e, out, errors) => {
        if (e?.killed) return ok({ name, error: `The run hangs, stopped after ${PATIENCE} s` });
        try {
          ok(JSON.parse(out) as Result);
        } catch {
          ok({ name, error: errors.trim() || e?.message || 'The run gave no result' });
        }
      },
    ),
  );

/* As many runs at the same time as there are processor cores */
async function playAll(names: string[], seed: string) {
  const open = [...names],
    results: Result[] = [];
  const worker = async () => {
    while (open.length) {
      results.push(await startRun(open.shift()!, seed));
      if (results.length % 50 === 0) console.log(`${results.length} of ${names.length} runs`);
    }
  };
  await Promise.all(Array.from({ length: os.availableParallelism() }, worker));
  return results;
}

function parseOptions(args: string[]) {
  const o = { seed: new Date().toISOString().slice(0, 10), rounds: '', only: '', part: '1/1' };
  for (let i = 0; i < args.length; i += 2) {
    const k = args[i]!.replace(/^--/, '');
    if (!(k in o) || !args[i + 1]) throw new Error('Unknown or empty option: ' + args[i]);
    o[k as keyof typeof o] = args[i + 1]!;
  }
  if (o.rounds && !/^[1-9]\d*$/.test(o.rounds))
    throw new Error('--rounds must be a whole number of at least 1');
  const [part, parts] = o.part.split('/').map(Number);
  if (!(part! >= 1 && part! <= parts!)) throw new Error('--part must look like 1/3');
  return o;
}

function choose({ seed, rounds, only, part }: Options) {
  let names = ALL.filter((name) => name === only || name.startsWith(only && only + '/'));
  if (!names.length) throw new Error('No run is called ' + only);
  if (rounds && +rounds < names.length) {
    const next = seededRandom(seed),
      order = new Map(names.map((name) => [name, next()]));
    names = names.sort((a, b) => order.get(a)! - order.get(b)!).slice(0, +rounds);
  }
  const [mine, parts] = part.split('/').map(Number);
  return names.filter((_, i) => i % parts! === mine! - 1);
}

/* Message without its numbers, and the place in the code */
const errorKey = (error: string) => error.split('\n').slice(0, 2).join('\n').replace(/\d+/g, '0');

async function main(o: Options) {
  const names = choose(o),
    results = await playAll(names, o.seed),
    failed = results.filter((r): r is Result & { error: string } => !!r.error);
  const lines = [
    '## Bot plays everything',
    '',
    `${results.length} runs with seed ${o.seed}, ${results.filter((r) => r.won).length} won, ${failed.length} with errors.`,
  ];
  /* One mistake can hit hundreds of runs, so the same error is only shown once */
  for (const list of Map.groupBy(failed, (r) => errorKey(r.error)).values()) {
    const { name, second, error, save } = list[0]!,
      command = `node tests/endurance.ts --seed ${o.seed} --only ${name}`;
    lines.push(
      '',
      `### ${list.length} × ${error.split('\n')[0]}`,
      '',
      `First in ${name}${second === undefined ? '' : ` at second ${second}`}, repeat with \`${command}\``,
      '',
      '```',
      error,
      ...(save ? ['', JSON.stringify(save)] : []),
      '```',
    );
    if (process.env.GITHUB_ACTIONS)
      console.log(`::error title=${list.length} × ${name}::${error.split('\n')[0]} (${command})`);
  }
  console.log(lines.join('\n'));
  if (process.env.GITHUB_STEP_SUMMARY)
    appendFileSync(process.env.GITHUB_STEP_SUMMARY, lines.join('\n') + '\n');
  if (failed.length) process.exitCode = 1;
}

try {
  const o = parseOptions(process.argv.slice(2));
  await (process.env.ENDURANCE_PART ? playRun(o) : main(o));
} catch (e) {
  console.error((e as Error).message);
  process.exitCode = 1;
}
