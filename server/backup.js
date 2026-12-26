/* Daily copies of the database next to it. Restoring is described in server/README.md. */
import { mkdirSync, readdirSync, renameSync, rmSync } from 'node:fs';
import path from 'node:path';
import { BACKUP } from './config.js';

/* leaderboard-2027-01-02T03-04-05Z.db */
const NAME = /^leaderboard-(\d{4}-\d\d-\d\d)T(\d\d)-(\d\d)-(\d\d)Z\.db$/;
const timeOf = (file) => Date.parse(file.replace(NAME, '$1T$2:$3:$4Z'));

/* Newest first, other files in the folder are left alone */
export const listBackups = (folder) =>
  readdirSync(folder)
    .filter((file) => NAME.test(file))
    .sort()
    .reverse();

export function backup(store, folder, now) {
  mkdirSync(folder, { recursive: true });
  const file = `leaderboard-${new Date(now).toISOString().slice(0, 19).replaceAll(':', '-')}Z.db`,
    target = path.join(folder, file);
  /* Written under another name first, so that a crash leaves no half copy */
  rmSync(target + '.tmp', { force: true });
  store.copyTo(target + '.tmp');
  renameSync(target + '.tmp', target);
  for (const old of listBackups(folder).slice(BACKUP.keep)) rmSync(path.join(folder, old));
  return file;
}

/* Backs up when the newest copy is a day old. Returns the state for /health. */
export function scheduleBackups(store, folder, now = Date.now) {
  let last = null;
  const check = () => {
    try {
      mkdirSync(folder, { recursive: true });
      const [newest] = listBackups(folder);
      if (!newest || now() - timeOf(newest) >= BACKUP.every)
        last = { ok: true, at: now(), name: backup(store, folder, now()) };
      else if (!last?.ok) last = { ok: true, at: timeOf(newest), name: newest };
    } catch (e) {
      console.error('Backup failed:', e);
      last = { ok: false, at: now() };
    }
  };
  check();
  setInterval(check, BACKUP.check).unref();
  return () => last;
}
