/* Misst die Schwierigkeit: Der Bot spielt viele Arbeitstage, verteilt auf mehrere Prozesse.
   node tests/simulation.js [--rounds 40] [--bot smart|random] [--place office|server|canteen]
                            [--day 0|1|2] [--character hero|intern|...] [--weapons all|start]
                            [--upgrades none|all|cushion:5,veto:3] [--goal weapons|gear|...]
                            [--file src/main.js]
   Mit --weapons start ist noch nichts freigeschaltet, wie in der ersten Runde.
   --upgrades legt fest, was im Büro-Shop gekauft ist, mit --goal gilt eine Zielvereinbarung.
   Alle Figuren und Upgrades stehen in src/data/career.js, alle Ziele in src/data/goals.js. */
import { execFile } from 'node:child_process';
import os from 'node:os';
import path from 'node:path';
import load from './environment.js';
import { ACHIEVEMENTS, CHARACTERS, UPGRADES } from '../src/data/career.js';
import { PLACES } from '../src/data/days.js';
import { GOALS, STAKES } from '../src/data/goals.js';

const DEFAULTS = {
  rounds: '40',
  bot: 'smart',
  place: 'office',
  day: '0',
  character: 'hero',
  weapons: 'all',
  upgrades: 'none',
  goal: 'none',
  file: path.join(import.meta.dirname, '..', 'src', 'main.js'),
};
const ALLOWED = {
  bot: ['smart', 'random'],
  place: Object.keys(PLACES),
  day: ['0', '1', '2'],
  character: Object.keys(CHARACTERS),
  weapons: ['all', 'start'],
  goal: ['none', ...Object.keys(GOALS)],
};

/* Aus „cushion:5,veto:3“ werden die Stufen für den Spielstand */
function parseUpgrades(s) {
  if (s === 'none') return {};
  if (s === 'all')
    return Object.fromEntries(Object.entries(UPGRADES).map(([k, { p }]) => [k, p.length]));
  return Object.fromEntries(
    s.split(',').map((part) => {
      const [k, level] = part.split(':');
      if (!Object.hasOwn(UPGRADES, k) || !(+level >= 0 && +level <= UPGRADES[k].p.length))
        throw new Error('Unbekanntes Upgrade oder falsche Stufe: ' + part);
      return [k, +level];
    }),
  );
}

function parseOptions(args) {
  const o = { ...DEFAULTS };
  for (let i = 0; i < args.length; i += 2) {
    const k = args[i].replace(/^--/, ''),
      v = args[i + 1];
    if (!(k in DEFAULTS) || v === undefined)
      throw new Error('Unbekannte oder leere Option: ' + args[i]);
    if (ALLOWED[k] && !ALLOWED[k].includes(v))
      throw new Error(`--${k} muss einer dieser Werte sein: ${ALLOWED[k].join(', ')}`);
    o[k] = v;
  }
  if (!/^[1-9]\d*$/.test(o.rounds)) throw new Error('--rounds muss eine ganze Zahl ab 1 sein');
  parseUpgrades(o.upgrades);
  return o;
}

async function runPart(o) {
  const test = await load(o.file);
  await import('./bot.js');
  const results = [];
  for (let i = 0; i < +o.rounds; i++) {
    /* Jede Runde startet gleich: dieselben Käufe, alle oder nur die ersten Waffen freigeschaltet. */
    Object.assign(test.S, {
      character: o.character,
      day: +o.day,
      place: o.place,
      upgrades: parseUpgrades(o.upgrades),
      money: STAKES[0],
      goal: o.goal === 'none' ? null : { k: o.goal, stake: STAKES[0] },
      achievements:
        o.weapons === 'all' ? Object.keys(ACHIEVEMENTS).filter((k) => ACHIEVEMENTS[k].w) : [],
    });
    const { won, seconds, goal } = playDay(o.bot === 'smart');
    results.push({ won, seconds, goal });
  }
  process.stdout.write(JSON.stringify(results));
}

async function distribute(o) {
  const n = +o.rounds,
    processes = Math.min(n, 4, Math.max(1, os.cpus().length >> 1));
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
  console.log(
    `Bot ${o.bot}, Figur ${o.character}, Ort ${o.place}, Tag ${o.day}, Waffen ${o.weapons}, Upgrades ${o.upgrades}`,
  );
  console.log(
    `${wins} von ${n} Runden gewonnen (${Math.round((wins / n) * 100)} %), Rundendauer im Median ${times[n >> 1]} s`,
  );
  if (o.goal !== 'none') {
    const reached = all.filter((e) => e.goal === 'done').length;
    console.log(
      `Ziel ${o.goal} in ${reached} Runden geschafft (${Math.round((reached / n) * 100)} %)`,
    );
  }
}

try {
  const o = parseOptions(process.argv.slice(2));
  await (process.env.SIMULATION_PART ? runPart(o) : distribute(o));
} catch (e) {
  console.error(e.message);
  process.exitCode = 1;
}
