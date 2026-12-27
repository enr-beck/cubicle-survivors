/* Administration of the leaderboard, also while it is running:
   node server/admin.js find <part of a name>
   node server/admin.js block|unblock|remove <id>
   node server/admin.js rename <id> <new name>
   node server/admin.js backup */
import { backup } from './backup.js';
import { readConfig } from './config.js';
import { checkName } from './rules.js';
import { openStore } from './store.js';

const [command, value, ...rest] = process.argv.slice(2),
  config = readConfig(),
  id = Number(value);

const COMMANDS = {
  find(store) {
    const players = store.find(value || '');
    if (!players.length) return false;
    for (const p of players)
      console.log(
        `${p.id}  ${p.name}  results: ${p.results}  best: ${p.best ?? '-'}${p.blocked ? '  blocked' : ''}`,
      );
    return true;
  },
  /* Results disappear from all boards, the player does not notice */
  block: (store) => store.block(id, true),
  unblock: (store) => store.block(id, false),
  remove: (store) => store.removePlayer(id),
  rename: (store) => store.rename(id, checkName(rest.join(' '))),
  backup(store) {
    if (!config.backups) throw new Error('BACKUP_DIR is not set');
    console.log(backup(store, config.backups, Date.now()));
    return true;
  },
};

if (!Object.hasOwn(COMMANDS, command || '')) {
  console.error('Commands: find <name>, block|unblock|remove <id>, rename <id> <name>, backup');
  process.exitCode = 2;
} else {
  const store = openStore(config.database);
  try {
    const found = COMMANDS[command](store);
    console.log(found ? 'Done' : 'No such player');
    if (!found) process.exitCode = 1;
  } catch (e) {
    console.error(e.message);
    process.exitCode = 1;
  } finally {
    store.close();
  }
}
