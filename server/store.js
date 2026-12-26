/* Database of the leaderboard: players, registered runs and the best result per player and board. */
import { createHash, randomBytes } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { LIMITS } from './config.js';

/* Step i lifts the database from version i to i + 1. Only ever add steps, never change old ones. */
const MIGRATIONS = [
  `CREATE TABLE players (
     id INTEGER PRIMARY KEY,
     key TEXT NOT NULL UNIQUE,
     name TEXT NOT NULL,
     blocked INTEGER NOT NULL DEFAULT 0,
     created INTEGER NOT NULL
   ) STRICT;
   CREATE TABLE runs (
     id TEXT PRIMARY KEY,
     player INTEGER NOT NULL REFERENCES players ON DELETE CASCADE,
     date TEXT NOT NULL,
     conditions TEXT NOT NULL,
     started INTEGER NOT NULL
   ) STRICT;
   CREATE INDEX runs_started ON runs (started);
   CREATE INDEX runs_player ON runs (player);
   CREATE TABLE results (
     date TEXT NOT NULL,
     conditions TEXT NOT NULL,
     player INTEGER NOT NULL REFERENCES players ON DELETE CASCADE,
     points INTEGER NOT NULL,
     time REAL NOT NULL,
     kills INTEGER NOT NULL,
     won INTEGER NOT NULL,
     finished INTEGER NOT NULL,
     PRIMARY KEY (date, conditions, player)
   ) STRICT;
   CREATE INDEX results_board ON results (date, conditions, points DESC, finished);
   CREATE INDEX results_player ON results (player);
   CREATE INDEX results_finished ON results (finished);`,
];

const hash = (key) => createHash('sha256').update(key).digest('hex');

export function openStore(file) {
  const db = new DatabaseSync(file);
  db.exec('PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 2000; PRAGMA journal_mode = WAL;');

  const transaction = (work) => {
    db.exec('BEGIN IMMEDIATE');
    try {
      const result = work();
      db.exec('COMMIT');
      return result;
    } catch (e) {
      db.exec('ROLLBACK');
      throw e;
    }
  };

  const { user_version: version } = db.prepare('PRAGMA user_version').get();
  if (version > MIGRATIONS.length)
    throw new Error(
      `The database has version ${version}, this service only knows up to ${MIGRATIONS.length}`,
    );
  for (let i = version; i < MIGRATIONS.length; i++)
    transaction(() => db.exec(`${MIGRATIONS[i]} PRAGMA user_version = ${i + 1};`));

  const sql = {
    player: db.prepare('SELECT id, name, blocked FROM players WHERE key = ?'),
    addPlayer: db.prepare('INSERT INTO players (key, name, created) VALUES (?, ?, ?)'),
    rename: db.prepare('UPDATE players SET name = ? WHERE id = ?'),
    removePlayer: db.prepare('DELETE FROM players WHERE id = ?'),
    block: db.prepare('UPDATE players SET blocked = ? WHERE id = ?'),
    addRun: db.prepare(
      'INSERT INTO runs (id, player, date, conditions, started) VALUES (?, ?, ?, ?, ?)',
    ),
    run: db.prepare('SELECT date, conditions, started FROM runs WHERE id = ? AND player = ?'),
    removeRun: db.prepare('DELETE FROM runs WHERE id = ?'),
    /* Only a better result replaces the old one, in case of a tie the earlier one stays */
    addResult: db.prepare(
      `INSERT INTO results (date, conditions, player, points, time, kills, won, finished)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT DO UPDATE SET points = excluded.points, time = excluded.time, kills = excluded.kills,
         won = excluded.won, finished = excluded.finished
       WHERE excluded.points > points`,
    ),
    top: db.prepare(
      `SELECT name, points, time, kills, won, player FROM results JOIN players ON players.id = player
       WHERE date = ? AND conditions = ? AND NOT blocked
       ORDER BY points DESC, finished, player LIMIT ?`,
    ),
    count: db.prepare(
      `SELECT count(*) AS n FROM results JOIN players ON players.id = player
       WHERE date = ? AND conditions = ? AND NOT blocked`,
    ),
    own: db.prepare(
      `SELECT points, time, kills, won, finished FROM results
       WHERE date = ? AND conditions = ? AND player = ?`,
    ),
    ahead: db.prepare(
      `SELECT count(*) AS n FROM results JOIN players ON players.id = player
       WHERE date = ? AND conditions = ? AND NOT blocked
         AND (points > ? OR (points = ? AND (finished < ? OR (finished = ? AND player < ?))))`,
    ),
    oldRuns: db.prepare('DELETE FROM runs WHERE started < ?'),
    oldResults: db.prepare('DELETE FROM results WHERE finished < ?'),
    /* Blocked players stay, otherwise the block would end by itself */
    idlePlayers: db.prepare(
      `DELETE FROM players WHERE created < ? AND NOT blocked
         AND NOT EXISTS (SELECT 1 FROM results WHERE player = players.id)
         AND NOT EXISTS (SELECT 1 FROM runs WHERE player = players.id)`,
    ),
    find: db.prepare(
      `SELECT players.id, name, blocked, count(date) AS results, max(points) AS best
       FROM players LEFT JOIN results ON player = players.id
       WHERE instr(lower(name), lower(?)) GROUP BY players.id ORDER BY players.id DESC LIMIT 100`,
    ),
  };
  const row = ({ name, points, time, kills, won }) => ({ name, points, time, kills, won: !!won });

  return {
    player: (key) => sql.player.get(hash(key)),
    addPlayer: (key, name, now) => Number(sql.addPlayer.run(hash(key), name, now).lastInsertRowid),
    rename: (id, name) => sql.rename.run(name, id).changes > 0,
    removePlayer: (id) => sql.removePlayer.run(id).changes > 0,
    block: (id, blocked) => sql.block.run(blocked ? 1 : 0, id).changes > 0,
    find: (name) => sql.find.all(name),

    startRun(player, date, conditions, now) {
      const id = randomBytes(18).toString('base64url');
      sql.addRun.run(id, player, date, conditions, now);
      return id;
    },
    run: (id, player) => sql.run.get(id, player),
    /* The run is used up, even if the result is no improvement */
    finishRun: (id, player, { date, conditions }, { points, time, kills, won }, now) =>
      transaction(() => {
        sql.removeRun.run(id);
        return (
          sql.addResult.run(date, conditions, player, points, time, kills, won ? 1 : 0, now)
            .changes > 0
        );
      }),

    /* The best of a board, with the own place even if it is further down. A blocked player still sees their own result. */
    board(date, conditions, player) {
      const own = player && sql.own.get(date, conditions, player);
      return {
        total: sql.count.get(date, conditions).n,
        rows: sql.top
          .all(date, conditions, LIMITS.rows)
          .map((r) => ({ ...row(r), own: r.player === player })),
        own: own
          ? {
              rank:
                1 +
                sql.ahead.get(
                  date,
                  conditions,
                  own.points,
                  own.points,
                  own.finished,
                  own.finished,
                  player,
                ).n,
              points: own.points,
              time: own.time,
              kills: own.kills,
              won: !!own.won,
            }
          : null,
      };
    },

    cleanUp: (now) =>
      transaction(() => {
        sql.oldRuns.run(now - LIMITS.run);
        sql.oldResults.run(now - LIMITS.keep);
        sql.idlePlayers.run(now - LIMITS.keep);
      }),
    /* A complete copy, also while the service is running */
    copyTo: (target) => db.prepare('VACUUM INTO ?').run(target),
    ready: () => db.prepare('SELECT 1 AS ok').get().ok === 1,
    close: () => db.close(),
  };
}
