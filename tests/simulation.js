/* Misst die Schwierigkeit: Der Bot spielt viele Arbeitstage, verteilt auf mehrere Prozesse.
   node tests/simulation.js [--runden 40] [--bot klug|zufall] [--ort buero|server]
                            [--tag 0|1|2] [--figur hero|prakti|haus|it] [--datei index.html] */
const { execFile } = require('child_process'), os = require('os'), path = require('path');

const STANDARD = { runden: '40', bot: 'klug', ort: 'buero', tag: '0', figur: 'hero', datei: path.join(__dirname, '..', 'index.html') };
const ERLAUBT = { bot: ['klug', 'zufall'], ort: ['buero', 'server'], tag: ['0', '1', '2'], figur: ['hero', 'prakti', 'haus', 'it'] };

function optionen(args) {
  const o = { ...STANDARD };
  for (let i = 0; i < args.length; i += 2) {
    const k = args[i].replace(/^--/, ''), v = args[i + 1];
    if (!(k in STANDARD) || v === undefined) throw new Error('Unbekannte oder leere Option: ' + args[i]);
    if (ERLAUBT[k] && !ERLAUBT[k].includes(v)) throw new Error(`--${k} muss einer dieser Werte sein: ${ERLAUBT[k].join(', ')}`);
    o[k] = v;
  }
  if (!/^[1-9]\d*$/.test(o.runden)) throw new Error('--runden muss eine ganze Zahl ab 1 sein');
  return o;
}

function arbeiten(o) {
  const test = require('./umgebung.js')(o.datei);
  require('./bot.js');
  const ergebnisse = [];
  for (let i = 0; i < +o.runden; i++) {
    /* Jede Runde startet gleich: nichts gekauft, alle Waffen freigeschaltet. */
    Object.assign(test.S, { wer: o.figur, tag: +o.tag, ort: o.ort, ware: {}, erf: ['mittag', 'stau', 'daumen', 'chef'] });
    const { sieg, sekunden } = spiele(o.bot === 'klug');
    ergebnisse.push({ sieg, sekunden });
  }
  process.stdout.write(JSON.stringify(ergebnisse));
}

async function verteilen(o) {
  const n = +o.runden, prozesse = Math.min(n, 4, Math.max(1, os.cpus().length >> 1));
  const teile = Array.from({ length: prozesse }, (_, i) => Math.floor(n / prozesse) + (i < n % prozesse ? 1 : 0));
  const args = Object.entries(o).filter(([k]) => k !== 'runden').flatMap(([k, v]) => ['--' + k, v]);
  const alle = (await Promise.all(teile.map(r => new Promise((ok, fehler) =>
    execFile(process.execPath, [__filename, ...args, '--runden', String(r)],
      { env: { ...process.env, SIMULATION_TEIL: '1' } }, (e, out) => e ? fehler(e) : ok(JSON.parse(out))))))).flat();
  const zeiten = alle.map(e => e.sekunden).sort((a, b) => a - b), siege = alle.filter(e => e.sieg).length;
  console.log(`Bot ${o.bot}, Figur ${o.figur}, Ort ${o.ort}, Tag ${o.tag}`);
  console.log(`${siege} von ${n} Runden gewonnen (${Math.round(siege / n * 100)} %), Rundendauer im Median ${zeiten[n >> 1]} s`);
}

try {
  const o = optionen(process.argv.slice(2));
  if (process.env.SIMULATION_TEIL) arbeiten(o);
  else verteilen(o).catch(e => { console.error(e.message); process.exitCode = 1; });
} catch (e) { console.error(e.message); process.exitCode = 1; }
