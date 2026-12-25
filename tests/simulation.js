/* Misst die Schwierigkeit: Der Bot spielt viele Arbeitstage, verteilt auf mehrere Prozesse.
   node tests/simulation.js [--rounds 40] [--bot smart|random] [--place office|server]
                            [--day 0|1|2] [--character hero|intern|janitor|it] [--file index.html] */
const { execFile } = require('child_process'), os = require('os'), path = require('path');

const DEFAULTS = { rounds: '40', bot: 'smart', place: 'office', day: '0', character: 'hero', file: path.join(__dirname, '..', 'index.html') };
const ALLOWED = { bot: ['smart', 'random'], place: ['office', 'server'], day: ['0', '1', '2'], character: ['hero', 'intern', 'janitor', 'it'] };

function parseOptions(args) {
  const o = { ...DEFAULTS };
  for (let i = 0; i < args.length; i += 2) {
    const k = args[i].replace(/^--/, ''), v = args[i + 1];
    if (!(k in DEFAULTS) || v === undefined) throw new Error('Unbekannte oder leere Option: ' + args[i]);
    if (ALLOWED[k] && !ALLOWED[k].includes(v)) throw new Error(`--${k} muss einer dieser Werte sein: ${ALLOWED[k].join(', ')}`);
    o[k] = v;
  }
  if (!/^[1-9]\d*$/.test(o.rounds)) throw new Error('--rounds muss eine ganze Zahl ab 1 sein');
  return o;
}

function runPart(o) {
  const test = require('./environment.js')(o.file);
  require('./bot.js');
  const results = [];
  for (let i = 0; i < +o.rounds; i++) {
    /* Jede Runde startet gleich: nichts gekauft, alle Waffen freigeschaltet. */
    Object.assign(test.S, { character: o.character, day: +o.day, place: o.place, upgrades: {}, achievements: ['noon', 'paperjam', 'greenthumb', 'manager'] });
    const { won, seconds } = playDay(o.bot === 'smart');
    results.push({ won, seconds });
  }
  process.stdout.write(JSON.stringify(results));
}

async function distribute(o) {
  const n = +o.rounds, processes = Math.min(n, 4, Math.max(1, os.cpus().length >> 1));
  const parts = Array.from({ length: processes }, (_, i) => Math.floor(n / processes) + (i < n % processes ? 1 : 0));
  const args = Object.entries(o).filter(([k]) => k !== 'rounds').flatMap(([k, v]) => ['--' + k, v]);
  const all = (await Promise.all(parts.map(r => new Promise((ok, reject) =>
    execFile(process.execPath, [__filename, ...args, '--rounds', String(r)],
      { env: { ...process.env, SIMULATION_PART: '1' } }, (e, out) => e ? reject(e) : ok(JSON.parse(out))))))).flat();
  const times = all.map(e => e.seconds).sort((a, b) => a - b), wins = all.filter(e => e.won).length;
  console.log(`Bot ${o.bot}, Figur ${o.character}, Ort ${o.place}, Tag ${o.day}`);
  console.log(`${wins} von ${n} Runden gewonnen (${Math.round(wins / n * 100)} %), Rundendauer im Median ${times[n >> 1]} s`);
}

try {
  const o = parseOptions(process.argv.slice(2));
  if (process.env.SIMULATION_PART) runPart(o);
  else distribute(o).catch(e => { console.error(e.message); process.exitCode = 1; });
} catch (e) { console.error(e.message); process.exitCode = 1; }
