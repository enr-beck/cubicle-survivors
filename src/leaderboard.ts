/* Connection to the leaderboard of the daily shift (server/). Without a name nothing is sent about the player,
   without an address in the build (VITE_LEADERBOARD_URL) there is no leaderboard. The screen for it is src/ui/ranking.js. */

const KEY = 'cubicle-survivors-leaderboard';
const PATIENCE = 8000;

/* Changeable for the browser tests */
export const service = { url: import.meta.env?.VITE_LEADERBOARD_URL || '' };

/* Random key instead of an account, and the name. Whoever has the key is this player. */
export function loadMember() {
  try {
    const { key, name } = JSON.parse(localStorage.getItem(KEY)) || {};
    if (/^[\w-]{32,64}$/.test(key) && typeof name === 'string' && name) return { key, name };
  } catch (e) {}
  return null;
}
let member = loadMember();
export const memberName = () => (service.url && member?.name) || '';

function setMember(m) {
  member = m;
  try {
    if (m) localStorage.setItem(KEY, JSON.stringify(m));
    else localStorage.removeItem(KEY);
  } catch (e) {}
}
const newKey = () =>
  btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(24))))
    .replaceAll('+', '-')
    .replaceAll('/', '_');

/* Fails with an error whose code says why, 'offline' if there is no answer */
async function request(method, path, { key, body } = {}) {
  const fail = (code) => Object.assign(new Error(code), { code });
  let response, answer;
  try {
    response = await fetch(service.url + path, {
      method,
      headers: {
        ...(key && { Authorization: 'Bearer ' + key }),
        ...(body && { 'Content-Type': 'application/json' }),
      },
      body: body && JSON.stringify(body),
      signal: AbortSignal.timeout(PATIENCE),
    });
    answer = await response.json();
  } catch (e) {
    throw fail('offline');
  }
  if (!response.ok) throw fail(answer?.error || 'server');
  return answer;
}

/* Joins or changes the name */
export async function join(name) {
  const key = member?.key || newKey(),
    answer = await request('PUT', '/v1/player', { key, body: { name } });
  setMember({ key, name: answer.name });
}
/* Deletes the player and all results on the server */
export async function leave() {
  try {
    await request('DELETE', '/v1/player', { key: member.key });
  } catch (e) {
    /* nothing is stored there any more */
    if (e.code !== 'player') throw e;
  }
  setMember(null);
}

/* A board belongs to the date and its conditions, an update of the game may change them during the day */
export const conditions = ({ character, place, day }) => [character, place, day].join('/');

export const loadBoard = (shift) =>
  request(
    'GET',
    '/v1/board?' + new URLSearchParams({ date: shift.d, conditions: conditions(shift) }),
    { key: member?.key },
  );
export const loadImprint = () => request('GET', '/v1/imprint');

/* The current run, if it is registered: a promise of its number on the server */
let run = null;

async function register(shift) {
  const start = () =>
    request('POST', '/v1/runs', {
      key: member.key,
      body: { date: shift.d, conditions: conditions(shift) },
    });
  try {
    return (await start()).run;
  } catch (e) {
    /* Players without results are forgotten after a while */
    if (e.code !== 'player') throw e;
    await join(member.name);
    return (await start()).run;
  }
}
/* For every new run, shift is empty if it is not a daily shift */
export function startRun(shift) {
  run = shift && memberName() ? register(shift) : null;
  /* The failure only matters at the end of the run */
  run?.catch(() => {});
}

/* Submits the result once. Returns null if the run does not take part, otherwise a promise of the board. */
export function finishRun(result) {
  const current = run;
  run = null;
  if (!current || !memberName()) return null;
  return current.then(async (id) => {
    const send = () =>
      request('POST', '/v1/results', { key: member.key, body: { run: id, ...result } });
    try {
      return await send();
    } catch (e) {
      if (e.code !== 'offline') throw e;
      /* A short gap in the network should not cost the result */
      await new Promise((ok) => setTimeout(ok, 3000));
      return send();
    }
  });
}
