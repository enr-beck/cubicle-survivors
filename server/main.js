/* Starts the leaderboard: node server/main.js */
import { createApp } from './app.js';
import { scheduleBackups } from './backup.js';
import { BACKUP, readConfig } from './config.js';
import { openStore } from './store.js';

const config = readConfig(),
  store = openStore(config.database),
  lastBackup = config.backups ? scheduleBackups(store, config.backups) : () => null;

const cleanUp = () => {
  try {
    store.cleanUp(Date.now());
  } catch (e) {
    console.error('Cleaning up failed:', e);
  }
};
cleanUp();
setInterval(cleanUp, BACKUP.check).unref();

const server = createApp({ store, config, lastBackup });
server.listen(config.port, config.host, () =>
  console.log(`Leaderboard ${config.version} on http://${config.host}:${config.port}`),
);

for (const signal of ['SIGTERM', 'SIGINT'])
  process.on(signal, () => {
    server.close(() => {
      store.close();
      process.exit(0);
    });
    server.closeIdleConnections();
  });
