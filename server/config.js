/* Settings from environment variables, on the server they are in /etc/cubicle-survivors/env. */

import { existsSync, readFileSync } from 'node:fs';

/* The deployment puts the commit next to server/ */
const VERSION = new URL('../VERSION', import.meta.url);

const HOUR = 60 * 60 * 1000;
export const DAY = 24 * HOUR;

export const readConfig = (env = process.env) => ({
  host: env.HOST || '127.0.0.1',
  port: Number(env.PORT || 8795),
  database: env.DATABASE_FILE || 'leaderboard.db',
  /* Without a folder there are no backups */
  backups: env.BACKUP_DIR || '',
  /* JSON file with name, address (list of lines) and email of the operator, it stays out of the repository */
  imprint: env.IMPRINT_FILE || '',
  /* Pages that may use the leaderboard. Browsers enforce this, other programs don't. */
  origins: (env.ALLOWED_ORIGINS || 'http://localhost:5173')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean),
  /* Behind Caddy the address of the visitor is in a header */
  trustProxy: env.TRUST_PROXY === 'true',
  version: existsSync(VERSION) ? readFileSync(VERSION, 'utf8').trim() : 'dev',
});

export const LIMITS = {
  body: 2048,
  /* Rows of a board in one answer */
  rows: 50,
  /* A run may be paused, but not for longer than this */
  run: DAY,
  /* Results are deleted after this time, and players without results with them */
  keep: 90 * DAY,
  /* Per address: how many in which time */
  requests: { max: 120, per: 60 * 1000 },
  starts: { max: 40, per: 10 * 60 * 1000 },
  players: { max: 10, per: HOUR },
};
export const BACKUP = { every: DAY, check: HOUR, keep: 7 };
