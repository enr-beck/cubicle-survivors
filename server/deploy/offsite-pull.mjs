/* Fetches the encrypted backups of the leaderboard to a PC, see "Copies outside the server" in server/README.md.
   Needs only Node and ssh, also on Windows, and no other file of this repository:

   node offsite-pull.mjs --host cubicle-offsite@<server> --key <ssh key> --dir <folder>

   Backups that were missed while the PC was off are fetched later, the server keeps seven days.
   Exit code: 0 fine, 1 something failed or the newest copy is older than two days, 2 wrong call. */
import { spawn } from 'node:child_process';
import {
  closeSync,
  existsSync,
  mkdirSync,
  openSync,
  readFileSync,
  readdirSync,
  renameSync,
  rmSync,
} from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';

const DAY = 24 * 60 * 60 * 1000;
/* The privacy notice in src/lang/ promises this number */
const KEEP = 14 * DAY;
const STALE = 2 * DAY;
const NAME = /^leaderboard-(\d{4}-\d\d-\d\d)T(\d\d)-(\d\d)-(\d\d)Z\.db$/;
const COPY = '.age',
  UNFINISHED = '.age.part';

const { values } = parseArgs({
  options: { host: { type: 'string' }, key: { type: 'string' }, dir: { type: 'string' } },
});
const { host, key, dir } = values;
if (!host || host.startsWith('-') || !key || !dir) {
  console.error('Usage: node offsite-pull.mjs --host <user@server> --key <ssh key> --dir <folder>');
  process.exit(2);
}

const say = (text) => console.log(new Date().toISOString() + ' ' + text);
let failed = false;
const fail = (text) => {
  failed = true;
  say('ERROR ' + text);
};
const timeOf = (name) => Date.parse(name.replace(NAME, '$1T$2:$3:$4Z'));

/* Runs one request on the server. The answer goes into the file, or comes back as text without one. */
const request = (words, file) =>
  new Promise((ok, no) => {
    const target = file ? openSync(file, 'w') : 'pipe',
      /* BatchMode: runs unattended, so never wait for a question */
      options = [
        'BatchMode=yes',
        'IdentitiesOnly=yes',
        'ConnectTimeout=20',
        'ServerAliveInterval=15',
      ],
      args = ['-T', '-i', key, ...options.flatMap((o) => ['-o', o]), host, ...words],
      ssh = spawn(process.env.OFFSITE_TEST_SSH || 'ssh', args, {
        stdio: ['ignore', target, 'pipe'],
        windowsHide: true,
      });
    let text = '',
      errors = '';
    ssh.stdout?.on('data', (d) => (text += d));
    ssh.stderr.on('data', (d) => (errors += d));
    ssh.on('error', no);
    ssh.on('close', (code) => {
      if (file) closeSync(target);
      if (code === 0) ok(text);
      else no(new Error(errors.trim() || 'ssh ended with code ' + code));
    });
  });

/* Copies in the folder without their ending, the newest last. Other files are left alone. */
const copies = () =>
  readdirSync(dir)
    .filter((f) => f.endsWith(COPY) && NAME.test(f.slice(0, -COPY.length)))
    .map((f) => f.slice(0, -COPY.length))
    .sort();

const now = Date.now();
mkdirSync(dir, { recursive: true });
for (const f of readdirSync(dir)) if (f.endsWith(UNFINISHED)) rmSync(path.join(dir, f));
/* First, so that old copies also go when the server cannot be reached */
for (const name of copies())
  if (now - timeOf(name) > KEEP) {
    rmSync(path.join(dir, name + COPY));
    say('deleted, older than 14 days: ' + name);
  }

try {
  const names = (await request(['list'])).split(/\r?\n/).filter(Boolean);
  if (!names.every((name) => NAME.test(name))) throw new Error('unexpected answer of the server');
  for (const name of names) {
    const file = path.join(dir, name),
      part = file + UNFINISHED;
    if (existsSync(file + COPY)) continue;
    try {
      await request(['get', name], part);
      if (!readFileSync(part).subarray(0, 21).equals(Buffer.from('age-encryption.org/v1')))
        throw new Error('the file is not encrypted with age');
      renameSync(part, file + COPY);
      say('fetched ' + name);
    } catch (e) {
      rmSync(part, { force: true });
      fail(name + ': ' + e.message);
    }
  }
} catch (e) {
  fail(e.message);
}
const newest = copies().at(-1);
if (!newest || now - timeOf(newest) > STALE) fail('the newest copy is older than two days');
say(failed ? 'finished with errors' : 'finished');
process.exitCode = failed ? 1 : 0;
