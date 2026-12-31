/* Checks of the leaderboard in server/: node tests/server.ts */
import assert from 'node:assert';
import { execFileSync } from 'node:child_process';
import {
  chmodSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  readlinkSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { createApp } from '../server/app.js';
import { backup, listBackups } from '../server/backup.js';
import { BACKUP, DAY, LIMITS, readConfig } from '../server/config.js';
import { addressGroup, limiter } from '../server/limiter.js';
import { checkName, checkResult, checkToday, maxKills } from '../server/rules.js';
import { openStore } from '../server/store.js';

/* How a script ended */
interface Outcome {
  failed: boolean;
  output: string;
}
type Store = ReturnType<typeof openStore>;
/* What the checks look at: the status and the parsed answer, whose fields they compare themselves */
interface Answer {
  status: number;
  headers: Headers;
  body: Body;
}
interface Row {
  name: string;
  points: number;
  own: boolean;
  rank: number;
}
interface Body {
  error: string;
  run: string;
  points: number;
  improved: boolean;
  own: Row;
  rows: Row[];
  total: number;
  status: string;
  version: string;
}
interface Call {
  player?: number;
  body?: unknown;
  address?: string;
  headers?: Record<string, string>;
}
interface Result {
  time: number;
  kills: number;
  bonus: number;
  won: boolean;
}
interface Service {
  store: Store;
  clock: { now: number };
  call(method: string, target: string, options?: Call): Promise<Answer>;
  join(player: number, name: string): Promise<Answer>;
  start(player: number, date?: string, conditions?: string): Promise<Answer>;
  play(player: number, result: Result, conditions?: string): Promise<Answer>;
  board(player?: number, conditions?: string): Promise<Answer>;
}

const ORIGIN = 'https://game.example',
  NOW = Date.parse('2027-01-05T12:00:00Z'),
  DATE = '2027-01-05',
  SHIFT = 'hero/office/0',
  key = (n: number | string) => String(n).padStart(40, 'k');

/* A running service with a clock of its own */
async function service(work: (tools: Service) => Promise<void>, env = {}) {
  const store = openStore(':memory:'),
    clock = { now: NOW };
  const app = createApp({
    store,
    config: readConfig({ ALLOWED_ORIGINS: ORIGIN, TRUST_PROXY: 'true', ...env }),
    now: () => clock.now,
  });
  await new Promise<void>((ok) => app.listen(0, '127.0.0.1', ok));
  const url = `http://127.0.0.1:${(app.address() as AddressInfo).port}`;
  const call: Service['call'] = async (
    method,
    target,
    { player, body, address = '192.0.2.1', headers } = {},
  ) => {
    const response = await fetch(url + target, {
      method,
      headers: {
        Origin: ORIGIN,
        'X-Forwarded-For': address,
        ...(player && { Authorization: `Bearer ${key(player)}` }),
        ...headers,
      },
      body: typeof body === 'object' ? JSON.stringify(body) : (body as string | undefined),
    });
    const text = await response.text();
    return {
      status: response.status,
      headers: response.headers,
      body: (text ? JSON.parse(text) : null) as Body,
    };
  };
  const join: Service['join'] = (player, name) =>
    call('PUT', '/v1/player', { player, body: { name } });
  const start: Service['start'] = (player, date = DATE, conditions = SHIFT) =>
    call('POST', '/v1/runs', { player, body: { date, conditions } });
  /* Plays a run: start, wait, submit */
  const play: Service['play'] = async (player, result, conditions) => {
    const { run } = (await start(player, DATE, conditions)).body;
    clock.now += result.time * 1000;
    return call('POST', '/v1/results', { player, body: { run, ...result } });
  };
  const board: Service['board'] = (player, conditions = SHIFT) =>
    call('GET', `/v1/board?date=${DATE}&conditions=${conditions}`, { player });
  try {
    await work({ store, clock, call, join, start, play, board });
  } finally {
    app.closeAllConnections();
    await new Promise((ok) => app.close(ok));
    store.close();
  }
}
const lost = (time: number, kills: number) => ({ time, kills, bonus: 0, won: false });
const refused = (code: string) => (e: unknown) => (e as { code?: string }).code === code;

const folder = (work: (dir: string) => Promise<void> | void) => {
  const dir = mkdtempSync(path.join(tmpdir(), 'leaderboard-'));
  const clean = () => rmSync(dir, { recursive: true, force: true });
  return Promise.resolve()
    .then(() => work(dir))
    .finally(clean);
};

const CHECKS = {
  'Names: letters of all languages, no control characters or markup'() {
    for (const [value, name] of [
      ['  Änne   Müller ', 'Änne Müller'],
      ['Zoé_7', 'Zoé_7'],
      ['Ирина', 'Ирина'],
      ['ＡＢＣ', 'ABC'],
    ])
      assert.strictEqual(checkName(value), name);
    for (const value of [
      '',
      'a',
      '12345',
      'x'.repeat(17),
      '<b>bold</b>',
      'a\u202Eb',
      'a\u200Bb',
      'Z\u0351\u0352\u0353algo',
      null,
      7,
      ['ab'],
    ])
      assert.throws(() => checkName(value), refused('name'), JSON.stringify(value));
  },
  'Date: only days it is somewhere on earth right now'() {
    assert.strictEqual(checkToday('2027-01-05', NOW), '2027-01-05');
    /* at 12:00 UTC it is already the 6th in the far east */
    assert.strictEqual(checkToday('2027-01-06', NOW), '2027-01-06');
    for (const date of ['2027-01-04', '2027-01-07', '2027-02-30', '2027-1-5', '', null])
      assert.throws(() => checkToday(date, NOW), refused('date'), String(date));
  },
  'Results: everything the bot reached in real runs is accepted'() {
    /* seconds, enemies, bonus, won */
    for (const [time, kills, bonus, won] of [
      [557, 6100, 240, true],
      [575, 6300, 240, true],
      [683, 7443, 320, true],
      [491, 6354, 120, false],
      [299, 1437, 40, false],
      [135, 370, 0, false],
      [0.4, 0, 0, false],
    ] as const)
      assert(checkResult({ time, kills, bonus, won }, time).points >= kills);
  },
  'Results: points are calculated here, impossible values are rejected'() {
    const good = { time: 600, kills: 5000, bonus: 240, won: true };
    assert.strictEqual(
      checkResult({ ...good, points: 1e9 } as Result, 600).points,
      4800 + 5000 + 2400 + 2000 + 1200,
    );
    for (const change of [
      { time: 700 },
      { time: -1 },
      { time: NaN },
      { time: '600' },
      { kills: 1.5 },
      { kills: Math.ceil(maxKills(600)) + 1 },
      { bonus: 400 },
      { bonus: 0 },
      { won: 1 },
      { time: 400, bonus: 120 },
    ])
      assert.throws(
        () => checkResult({ ...good, ...change }, 600),
        refused('result'),
        JSON.stringify(change),
      );
  },
  'Addresses: an IPv6 network counts as one address, limits end with their window'() {
    assert.strictEqual(addressGroup('192.0.2.7'), '192.0.2.7');
    assert.strictEqual(addressGroup('::ffff:192.0.2.7'), '192.0.2.7');
    assert.strictEqual(
      addressGroup('2001:db8:0:1::5'),
      addressGroup('2001:0db8:0000:0001:a:b:c:d'),
    );
    assert.notStrictEqual(addressGroup('2001:db8:0:1::5'), addressGroup('2001:db8:0:2::5'));
    const allow = limiter({ max: 2, per: 1000 });
    assert.deepStrictEqual(
      [0, 1, 2, 1000].map((t) => allow('a', t)),
      [true, true, false, true],
    );
    assert(allow('b', 2));
  },

  'Board: best attempt per player, own place marked'() {
    return service(async ({ join, play, board }) => {
      await join(1, 'Anna');
      await join(2, 'Ben');
      const first = await play(1, lost(100, 200));
      assert.deepStrictEqual(
        [first.status, first.body.points, first.body.improved, first.body.own.rank],
        [200, 1200, true, 1],
      );
      assert.strictEqual((await play(2, lost(120, 300))).body.own.rank, 1);
      const worse = await play(1, lost(50, 10));
      assert.deepStrictEqual(
        [worse.body.improved, worse.body.own.points, worse.body.own.rank],
        [false, 1200, 2],
      );
      const { body } = await board(1);
      assert.strictEqual(body.total, 2);
      assert.deepStrictEqual(
        body.rows.map((r) => [r.name, r.points, r.own]),
        [
          ['Ben', 1500, false],
          ['Anna', 1200, true],
        ],
      );
      /* Without a key nobody is marked, and nothing internal gets out */
      const [row] = (await board()).body.rows;
      assert.deepStrictEqual(Object.keys(row!).sort(), [
        'kills',
        'name',
        'own',
        'points',
        'time',
        'won',
      ]);
      assert.strictEqual((await board()).body.own, null);
    });
  },
  'Board: in case of a tie the earlier result is ahead, also for the own place'() {
    return service(async ({ join, play, board }) => {
      for (const n of [1, 2, 3]) {
        await join(n, 'Player ' + n);
        await play(n, lost(100, 50));
      }
      const { rows } = (await board()).body;
      assert.deepStrictEqual(
        rows.map((r) => r.name),
        ['Player 1', 'Player 2', 'Player 3'],
      );
      for (const n of [1, 2, 3]) assert.strictEqual((await board(n)).body.own.rank, n);
    });
  },
  'Board: other conditions on the same day are a board of their own'() {
    return service(async ({ join, play, board }) => {
      await join(1, 'Anna');
      await play(1, lost(100, 50));
      await play(1, lost(60, 50), 'hero/server/0');
      assert.strictEqual((await board()).body.rows[0]!.points, 1050);
      assert.strictEqual((await board(1, 'hero/server/0')).body.rows[0]!.points, 650);
      assert.strictEqual((await board(1, 'hero/canteen/0')).body.total, 0);
    });
  },
  'Board: the own place is included even below the visible rows'() {
    return service(async ({ store, clock, join, play }) => {
      for (let i = 0; i < LIMITS.rows + 5; i++) {
        const id = store.addPlayer(key('p' + i), 'Player', clock.now);
        const run = { date: DATE, conditions: SHIFT };
        store.finishRun('x', id, run, { ...lost(200, 100), points: 5000 + i }, clock.now);
      }
      await join(1, 'Anna');
      const { body } = await play(1, lost(10, 1));
      assert.deepStrictEqual(
        [body.rows.length, body.own.rank, body.total],
        [LIMITS.rows, LIMITS.rows + 6, LIMITS.rows + 6],
      );
    });
  },
  'Runs: only once, only the own, not faster than the clock and not after a day'() {
    return service(async ({ clock, call, join, start }) => {
      await join(1, 'Anna');
      await join(2, 'Ben');
      const submit = (player: number, run: string, result: Result) =>
        call('POST', '/v1/results', { player, body: { run, ...result } });
      let { run } = (await start(1)).body;
      assert.strictEqual((await submit(1, run, lost(100, 5))).body.error, 'result');
      clock.now += 100e3;
      assert.strictEqual((await submit(2, run, lost(100, 5))).body.error, 'run');
      assert.strictEqual((await submit(1, run, lost(100, 5))).status, 200);
      assert.strictEqual((await submit(1, run, lost(100, 5))).body.error, 'run');
      ({ run } = (await start(1)).body);
      clock.now += DAY + 1;
      assert.strictEqual((await submit(1, run, lost(100, 5))).body.error, 'run');
      assert.strictEqual((await start(1, '2027-01-01')).body.error, 'date');
      assert.strictEqual((await start(1, '2027-01-06', 'hero/../0')).body.error, 'conditions');
      assert.strictEqual((await start(3)).body.error, 'player');
    });
  },
  'Players: rename, delete everything, block'() {
    return service(async ({ store, join, play, board, call }) => {
      await join(1, 'Anna');
      await join(2, 'Ben');
      await play(1, lost(100, 200));
      await play(2, lost(100, 100));
      await join(1, 'Anne');
      assert.strictEqual((await board()).body.rows[0]!.name, 'Anne');
      const [anne] = store.find('ann');
      assert.deepStrictEqual([anne!.results, anne!.best], [1, 1200]);
      store.block(anne!.id, true);
      /* The blocked player notices nothing, for the others they are gone */
      assert.strictEqual((await board(1)).body.own.points, 1200);
      assert.deepStrictEqual([(await board(2)).body.total, (await board(2)).body.own.rank], [1, 1]);
      assert.strictEqual((await call('DELETE', '/v1/player', { player: 2 })).status, 200);
      assert.strictEqual((await board()).body.total, 0);
      assert.strictEqual((await call('DELETE', '/v1/player', { player: 2 })).status, 401);
    });
  },
  'The key is only stored as a hash'() {
    return service(async ({ store, join }) => {
      await join(1, 'Anna');
      assert(store.player(key(1)));
      assert(!JSON.stringify(store.find('')).includes(key(1)));
    });
  },
  'Requests: foreign pages, broken and oversized bodies, unknown addresses'() {
    return service(async ({ call }) => {
      const status = async (...a: Parameters<Service['call']>) => (await call(...a)).status;
      const foreign = await call('GET', '/health', { headers: { Origin: 'https://evil.example' } });
      assert.strictEqual(foreign.status, 403);
      assert.strictEqual(foreign.headers.get('access-control-allow-origin'), null);
      const preflight = await call('OPTIONS', '/v1/player');
      assert.strictEqual(preflight.status, 204);
      assert.strictEqual(preflight.headers.get('access-control-allow-origin'), ORIGIN);
      assert.match(preflight.headers.get('access-control-allow-headers')!, /Authorization/);
      assert.strictEqual(await status('PUT', '/v1/player', { player: 1, body: '{' }), 400);
      assert.strictEqual(await status('PUT', '/v1/player', { player: 1, body: '[1]' }), 400);
      assert.strictEqual(
        await status('PUT', '/v1/player', { player: 1, body: { name: 'x'.repeat(5000) } }),
        413,
      );
      assert.strictEqual(await status('PUT', '/v1/player', { body: { name: 'Anna' } }), 401);
      assert.strictEqual(await status('GET', '/v1/board'), 400);
      assert.strictEqual(await status('GET', '/toString'), 404);
      const health = await call('GET', '/health');
      assert.deepStrictEqual(
        [health.status, health.body.status, health.body.version],
        [200, 'ok', 'dev'],
      );
    });
  },
  'Imprint: only the known fields, 404 without a file'() {
    return folder(async (dir) => {
      const file = path.join(dir, 'imprint.json'),
        imprint = { name: 'A B', address: ['Street 1', '12345 Town'], email: 'a@example.org' };
      await service(
        async ({ call }) => {
          assert.strictEqual((await call('GET', '/v1/imprint')).status, 404);
          writeFileSync(file, JSON.stringify({ ...imprint, secret: 1 }));
          assert.deepStrictEqual((await call('GET', '/v1/imprint')).body, imprint);
        },
        { IMPRINT_FILE: file },
      );
    });
  },
  'Limits count per visitor, a forged header does not help'() {
    return service(async ({ call }) => {
      let n = 100;
      const join = (address: string) =>
        call('PUT', '/v1/player', { player: n++, body: { name: 'Anna' }, address });
      for (let i = 0; i < LIMITS.players.max; i++)
        assert.strictEqual((await join(`10.0.0.${i}, 192.0.2.1`)).status, 200);
      assert.strictEqual((await join('10.9.9.9, 192.0.2.1')).status, 429);
      assert.strictEqual((await join('192.0.2.2')).status, 200);
    });
  },
  'Cleaning up: old results and players without results go, blocked ones stay'() {
    const store = openStore(':memory:');
    const add = (n: number, at: number) => {
      const id = store.addPlayer(key(n), 'Player ' + n, at);
      store.finishRun(
        'x',
        id,
        { date: DATE, conditions: SHIFT },
        { ...lost(9, 1), points: 91 },
        at,
      );
      return id;
    };
    add(1, NOW - LIMITS.keep - 1);
    store.block(add(2, NOW - LIMITS.keep - 1), true);
    add(3, NOW - DAY);
    store.cleanUp(NOW);
    assert.deepStrictEqual(
      store.find('').map((p) => [p.name, p.results]),
      [
        ['Player 3', 1],
        ['Player 2', 0],
      ],
    );
    store.close();
  },
  'Backup: complete copy that can be opened, only the newest stay'() {
    return folder((dir) => {
      const store = openStore(path.join(dir, 'live.db'));
      store.addPlayer(key(1), 'Anna', NOW);
      writeFileSync(path.join(dir, 'note.txt'), '');
      for (let i = 0; i < BACKUP.keep + 2; i++) backup(store, dir, NOW + i * DAY);
      const files = listBackups(dir);
      assert.strictEqual(files.length, BACKUP.keep);
      assert.strictEqual(files[0], 'leaderboard-2027-01-13T12-00-00Z.db');
      assert(existsSync(path.join(dir, 'note.txt')));
      store.close();
      const copy = openStore(path.join(dir, files[0]));
      assert.strictEqual(copy.player(key(1))!.name, 'Anna');
      copy.close();
    });
  },

  'Deployment: switches over, goes back if the new version is broken, keeps three'() {
    if (process.platform === 'win32') return;
    return folder(async (dir) => {
      const app = path.join(dir, 'opt/cubicle-survivors'),
        bin = path.join(dir, 'bin'),
        current = path.join(app, 'current');
      mkdirSync(path.join(app, 'releases'), { recursive: true });
      mkdirSync(bin);
      const stub = (name: string, code: string) => {
        writeFileSync(path.join(bin, name), code);
        chmodSync(path.join(bin, name), 0o755);
      };
      /* sudo -n systemctl restart: "starts" the release by noting its version, a broken one answers nothing */
      stub(
        'sudo',
        `#!/bin/sh\nif [ -f "${current}/broken" ]; then echo none; else cat "${current}/VERSION"; fi > "${dir}/running"\n`,
      );
      stub('journalctl', '#!/bin/sh\necho "(log)"\n');
      const health = createServer((_, response) => {
        const version = existsSync(path.join(dir, 'running'))
          ? readFileSync(path.join(dir, 'running'), 'utf8').trim()
          : '';
        response.end(JSON.stringify({ status: 'ok', version }));
      });
      await new Promise<void>((ok) => health.listen(0, '127.0.0.1', ok));
      const { execFile } = await import('node:child_process');
      const deploy = (version: string, broken?: boolean) => {
        const source = path.join(dir, 'source-' + version),
          archive = path.join(dir, version + '.tgz');
        mkdirSync(path.join(source, 'server'), { recursive: true });
        writeFileSync(path.join(source, 'VERSION'), version + '\n');
        writeFileSync(path.join(source, 'package.json'), '{"type":"module"}');
        writeFileSync(path.join(source, 'server/app.js'), '');
        if (broken) writeFileSync(path.join(source, 'broken'), '');
        execFileSync('tar', ['-czf', archive, '-C', source, '.']);
        return new Promise<Outcome>((ok) =>
          execFile(
            'bash',
            [path.join(import.meta.dirname, '../server/deploy/deploy.sh'), version, archive],
            {
              env: {
                ...process.env,
                PATH: bin + ':' + process.env.PATH,
                DEPLOY_TEST_ROOT: dir,
                DEPLOY_TEST_PORT: String((health.address() as AddressInfo).port),
                DEPLOY_TEST_WAIT: '2',
              },
            },
            (e, out, err) => ok({ failed: !!e, output: out + err }),
          ),
        );
      };
      const active = () => readFileSync(path.join(current, 'VERSION'), 'utf8').trim();
      try {
        const first = await deploy('aaaaaaa1');
        assert(!first.failed, first.output);
        assert.strictEqual(active(), 'aaaaaaa1');
        const before = readlinkSync(current);
        const broken = await deploy('bbbbbbb2', true);
        assert(broken.failed, broken.output);
        assert.strictEqual(readlinkSync(current), before);
        assert.strictEqual(readFileSync(path.join(dir, 'running'), 'utf8').trim(), 'aaaaaaa1');
        assert.strictEqual(readdirSync(path.join(app, 'releases')).length, 1);
        for (const v of ['ccccccc3', 'ddddddd4', 'eeeeeee5']) {
          const r = await deploy(v);
          assert(!r.failed, r.output);
        }
        assert.strictEqual(active(), 'eeeeeee5');
        assert.strictEqual(readdirSync(path.join(app, 'releases')).length, 3);
        assert((await deploy('../evil')).failed);
      } finally {
        await new Promise((ok) => health.close(ok));
      }
    });
  },

  async 'The monitoring reports a missing service and a missing or old backup'() {
    const hour = 60 * 60 * 1000;
    let answer: { code?: number; text?: string; version?: string; lastBackup?: unknown };
    const health = createServer((_, response) => {
      response.statusCode = answer.code || 200;
      response.end(answer.text ?? JSON.stringify({ status: 'ok', version: 'v', ...answer }));
    });
    await new Promise<void>((ok) => health.listen(0, '127.0.0.1', ok));
    const { execFile } = await import('node:child_process'),
      url = 'http://127.0.0.1:' + (health.address() as AddressInfo).port;
    /* What the check wrote for the page of the run */
    const summary = path.join(tmpdir(), `monitor-${process.pid}.md`),
      page = () => readFileSync(summary, 'utf8');
    const monitor = (next: typeof answer, address = url) => {
      answer = next;
      writeFileSync(summary, '');
      const script = path.join(import.meta.dirname, '../server/deploy/monitor.sh'),
        env = {
          ...process.env,
          MONITOR_WAIT: '0',
          no_proxy: '127.0.0.1',
          GITHUB_STEP_SUMMARY: summary,
          GITHUB_SERVER_URL: 'https://github.com',
          GITHUB_REPOSITORY: 'o/r',
        };
      return new Promise((ok) => execFile('bash', [script, address], { env }, (e) => ok(!e)));
    };
    const copy = (hours: number, ok = true) => ({
      lastBackup: { ok, at: Date.now() - hours * hour },
    });
    try {
      assert(await monitor(copy(25)), 'a backup from yesterday is fine');
      assert(page().includes('| ✅ healthy | v | 25 hours ago |'), page());
      const commit = 'a'.repeat(40);
      assert(await monitor({ version: commit, ...copy(1) }));
      assert(page().includes(`| [aaaaaaa](https://github.com/o/r/commit/${commit}) |`), page());
      assert(!(await monitor(copy(31))), 'old backup');
      assert(/\| ❌ [^|]+ \| v \| 31 hours ago \|/.test(page()), page());
      assert(!(await monitor(copy(1, false))), 'failed backup');
      assert(!(await monitor({ lastBackup: null })), 'no backup');
      assert(/\| ❌ [^|]+ \| v \| none \|/.test(page()), page());
      assert(!(await monitor({ code: 503, ...copy(1) })), 'database');
      assert(!(await monitor({ text: '<html>' })), 'another page');
    } finally {
      await new Promise((ok) => health.close(ok));
    }
    assert(!(await monitor({}, url)), 'unreachable');
    assert(/\| ❌ [^|]+ \| – \| – \|/.test(page()), page());
    rmSync(summary);
  },

  async 'Copies outside the server: encrypted, complete, old ones go, nothing else is handed out'() {
    await folder(async (dir) => {
      const { execFile } = await import('node:child_process'),
        bin = path.join(dir, 'bin'),
        root = path.join(dir, 'root'),
        copies = path.join(dir, 'pc'),
        conf = path.join(root, 'etc/cubicle-survivors'),
        backups = path.join(root, 'var/lib/cubicle-survivors/backups'),
        send = path.join(import.meta.dirname, '../server/deploy/offsite-send.sh'),
        pullScript = path.join(import.meta.dirname, '../server/deploy/offsite-pull.mjs');
      for (const d of [bin, conf, backups, copies]) mkdirSync(d, { recursive: true });
      const stub = (name: string, code: string) => {
        writeFileSync(path.join(bin, name), code);
        chmodSync(path.join(bin, name), 0o755);
      };
      /* ssh passes the words after the host on, sudo only allows the one command, age marks what it would encrypt */
      stub(
        'ssh',
        `#!/bin/bash\nwhile [[ "$1" != *@* ]]; do shift; done; shift\nif [ -f "${root}/cut" ] && [ "$1" = get ]; then echo half; exit 255; fi\nSSH_ORIGINAL_COMMAND="$*" exec bash "${send}"\n`,
      );
      stub(
        'sudo',
        `#!/bin/bash\n[ "$1 $2 $3 $4" = "-n -u cubicle /usr/local/bin/cubicle-survivors-offsite" ] || exit 1\nshift 4; exec bash "${send}" "$@"\n`,
      );
      stub(
        'age',
        '#!/bin/sh\n[ "$1 $2" = "--encrypt --recipients-file" ] || exit 1\necho age-encryption.org/v1; base64 "$4"\n',
      );
      const env = {
          ...process.env,
          PATH: bin + ':' + process.env.PATH,
          OFFSITE_TEST_ROOT: root,
          OFFSITE_TEST_SSH: path.join(bin, 'ssh'),
        },
        run = (command: string, args: string[], more?: Record<string, string>) =>
          new Promise<Outcome>((ok) =>
            execFile(command, args, { env: { ...env, ...more } }, (e, out, err) =>
              ok({ failed: !!e, output: out + err }),
            ),
          ),
        pull = () =>
          run('node', [
            pullScript,
            '--host',
            'cubicle-offsite@test',
            '--key',
            'k',
            '--dir',
            copies,
          ]),
        name = (days: number) =>
          `leaderboard-${new Date(Date.now() - days * DAY).toISOString().slice(0, 19).replaceAll(':', '-')}Z.db`,
        today = name(0),
        yesterday = name(1);
      writeFileSync(path.join(backups, today), 'secret today');
      writeFileSync(path.join(backups, yesterday), 'secret yesterday');
      writeFileSync(path.join(backups, today + '.tmp'), 'half');

      assert((await pull()).failed, 'no public key on the server');
      writeFileSync(path.join(conf, 'offsite-recipients.txt'), 'age1test\n');
      writeFileSync(path.join(root, 'cut'), '');
      assert((await pull()).failed, 'connection breaks off');
      assert.deepStrictEqual(readdirSync(copies), [], 'no half copy stays behind');
      rmSync(path.join(root, 'cut'));

      const old = name(15) + '.age',
        recent = name(13) + '.age';
      for (const f of [old, recent, 'notes.txt']) writeFileSync(path.join(copies, f), 'x');
      const good = await pull();
      assert(!good.failed, good.output);
      assert.deepStrictEqual(
        readdirSync(copies).sort(),
        [recent, today + '.age', yesterday + '.age', 'notes.txt'].sort(),
      );
      const [mark, content] = readFileSync(path.join(copies, today + '.age'), 'utf8').split('\n');
      assert.strictEqual(mark, 'age-encryption.org/v1');
      assert.strictEqual(Buffer.from(content!, 'base64').toString(), 'secret today');
      assert(!(await pull()).output.includes('fetched'), 'nothing twice');

      for (const bad of [
        '',
        'get',
        'get ../../env',
        `get ${today}.tmp`,
        'list; id',
        'get $(id)',
        'sh',
      ])
        assert(
          (await run('bash', [send], { SSH_CONNECTION: 'x', SSH_ORIGINAL_COMMAND: bad })).failed,
          'refused: ' + bad,
        );
    });
  },
};

let failures = 0;
for (const [name, f] of Object.entries(CHECKS)) {
  try {
    await f();
    console.log('ok      ' + name);
  } catch (e) {
    failures++;
    console.log(
      'FAILED  ' + name + '\n        ' + (e as Error).stack!.split('\n').join('\n        '),
    );
  }
}
process.exitCode = failures ? 1 : 0;
