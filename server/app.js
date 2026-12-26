/* Requests to the leaderboard. All answers are JSON, errors are { error: code }. */
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { LIMITS } from './config.js';
import { addressGroup, limiter } from './limiter.js';
import {
  Refusal,
  checkConditions,
  checkDate,
  checkKey,
  checkName,
  checkResult,
  checkToday,
} from './rules.js';

async function readBody(request) {
  const parts = [];
  let size = 0;
  for await (const part of request) {
    size += part.length;
    if (size > LIMITS.body) throw new Refusal(413, 'size');
    parts.push(part);
  }
  try {
    const body = JSON.parse(Buffer.concat(parts).toString('utf8'));
    if (body && typeof body === 'object' && !Array.isArray(body)) return body;
  } catch (e) {}
  throw new Refusal(400, 'json');
}

export function createApp({ store, config, lastBackup = () => null, now = Date.now }) {
  const limits = {
    requests: limiter(LIMITS.requests),
    starts: limiter(LIMITS.starts),
    players: limiter(LIMITS.players),
  };
  const allow = (kind, address) => {
    if (!limits[kind](address, now())) throw new Refusal(429, 'limit');
  };
  /* The key is in a header and not in the address, addresses end up in logs */
  const keyOf = (request) => checkKey(request.headers.authorization?.match(/^Bearer (\S+)$/)?.[1]);
  const playerOf = (request) => {
    const player = store.player(keyOf(request));
    if (!player) throw new Refusal(401, 'player');
    return player;
  };

  const routes = {
    'GET /health': () => ({
      status: store.ready() ? 'ok' : 'error',
      version: config.version,
      lastBackup: lastBackup(),
    }),

    /* Read every time, so that a change needs no restart */
    async 'GET /v1/imprint'() {
      try {
        const { name, address, email } = JSON.parse(await readFile(config.imprint, 'utf8'));
        return { name: String(name), address: address.map(String), email: String(email) };
      } catch (e) {
        throw new Refusal(404, 'imprint');
      }
    },

    /* Chooses a name or changes it */
    async 'PUT /v1/player'({ request, address }) {
      const key = keyOf(request),
        name = checkName((await readBody(request)).name),
        known = store.player(key);
      if (known) store.rename(known.id, name);
      else {
        allow('players', address);
        store.addPlayer(key, name, now());
      }
      return { name };
    },
    /* Deletes the player and all their results */
    'DELETE /v1/player'({ request }) {
      store.removePlayer(playerOf(request).id);
      return {};
    },

    async 'POST /v1/runs'({ request, address }) {
      const player = playerOf(request);
      allow('starts', address);
      const body = await readBody(request);
      const date = checkToday(body.date, now()),
        conditions = checkConditions(body.conditions);
      return { run: store.startRun(player.id, date, conditions, now()) };
    },
    async 'POST /v1/results'({ request }) {
      const player = playerOf(request),
        body = await readBody(request),
        run = typeof body.run === 'string' && store.run(body.run, player.id);
      if (!run || now() - run.started > LIMITS.run) throw new Refusal(404, 'run');
      const result = checkResult(body, (now() - run.started) / 1000);
      const improved = store.finishRun(body.run, player.id, run, result, now());
      return {
        points: result.points,
        improved,
        ...store.board(run.date, run.conditions, player.id),
      };
    },

    /* Everyone may look, with a key the own place is included */
    'GET /v1/board'({ request, query }) {
      const date = checkDate(query.get('date')),
        conditions = checkConditions(query.get('conditions'));
      const player = request.headers.authorization && store.player(keyOf(request));
      return store.board(date, conditions, player?.id);
    },
  };

  async function answer(request, response) {
    const { origin } = request.headers;
    response.setHeader('Vary', 'Origin');
    response.setHeader('Cache-Control', 'no-store');
    if (config.origins.includes(origin)) response.setHeader('Access-Control-Allow-Origin', origin);
    else if (origin) throw new Refusal(403, 'origin');
    if (request.method === 'OPTIONS') {
      response.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE');
      response.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type');
      response.setHeader('Access-Control-Max-Age', '86400');
      response.writeHead(204).end();
      return null;
    }
    const [path, search = ''] = request.url.split('?');
    const route = routes[`${request.method} ${path}`];
    if (!route) throw new Refusal(404, 'path');
    /* Caddy puts the real address at the end, anything before it comes from the visitor */
    const forwarded = config.trustProxy && request.headers['x-forwarded-for'];
    const address = addressGroup(
      (forwarded ? forwarded.split(',').at(-1).trim() : request.socket.remoteAddress) || '',
    );
    /* The check of the deployment must not run into a limit */
    if (path !== '/health') allow('requests', address);
    return route({ request, address, query: new URLSearchParams(search) });
  }

  const server = createServer(async (request, response) => {
    let status = 200,
      body;
    try {
      body = await answer(request, response);
      if (!body) return;
      if (body.status === 'error') status = 503;
    } catch (e) {
      if (!(e instanceof Refusal)) console.error(e);
      status = e instanceof Refusal ? e.status : 500;
      body = { error: e instanceof Refusal ? e.code : 'server' };
      /* The rest of a body that is too large is not read */
      if (status === 413) response.setHeader('Connection', 'close');
    }
    response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
    response.end(JSON.stringify(body));
  });
  server.requestTimeout = 15000;
  server.headersTimeout = 10000;
  return server;
}
